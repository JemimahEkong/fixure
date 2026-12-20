import { BrowserProvider, Contract, formatEther, parseEther, toQuantity } from "ethers";
import abi from "../../../contracts/FixureEscrow.abi.json";
import { deployment, bookingRef } from "./terms";

export const explorer = "https://sepolia.basescan.org";
export const deposit = parseEther("0.0001");
const chainId = toQuantity(deployment.chainId);

export async function connect(wallet) {
  if (!wallet) throw Error("Open Fixure in a browser with an Ethereum wallet.");
  await wallet.request({ method: "eth_requestAccounts" });
  if (await wallet.request({ method: "eth_chainId" }) !== chainId) {
    await wallet.request({ method: "wallet_switchEthereumChain", params: [{ chainId }] });
  }
  const provider = new BrowserProvider(wallet, undefined, { cacheTimeout: -1 });
  if ((await provider.getNetwork()).chainId !== BigInt(deployment.chainId))
    throw Error("Switch to Base Sepolia and reconnect.");
  const signer = await provider.getSigner();
  const contract = new Contract(deployment.address, abi, signer);
  if (await contract.arbitrator() !== deployment.arbitrator)
    throw Error("Unexpected escrow contract. Check the wallet network.");
  return { contract, signer, address: signer.address };
}

export async function readEscrow(session, booking) {
  const { contract, address } = session;
  const credit = await contract.credits(address);
  const link = booking?.escrow;
  if (!link?.customer || !link.artisan) return { credit, state: 0 };
  const id = await contract.jobId(link.customer, bookingRef(link.ref));
  const job = await contract.jobs(id);
  if (job.state && (job.artisan !== link.artisan || job.customer !== link.customer))
    throw Error("The wallets on chain differ from this booking. Check BaseScan.");
  return { credit, id, amount: job.amount, startBy: Number(job.startBy), state: Number(job.state) };
}

export function actions(role, address, booking, job) {
  const link = booking?.escrow;
  if (!job?.id) return [];
  if (role === "admin") return address === deployment.arbitrator && job.state === 4 ? ["resolve"] : [];
  if (!link || link[role] !== address) return [];
  if (role === "customer") {
    if (!job.state && booking.status === "CONFIRMED") return ["fund"];
    return ({ 1: ["refund"], 2: ["dispute"], 3: ["approve", "dispute"] })[job.state] || [];
  }
  return ({ 1: ["start", "refund"], 2: ["submit", "dispute", "refund"], 3: ["dispute", "refund"] })[job.state] || [];
}

export async function send(session, role, booking, action, award, onHash) {
  const { contract, address, signer } = session;
  const provider = signer.provider;
  if (Number(await provider.send("eth_chainId", [])) !== deployment.chainId ||
      (await provider.getSigner()).address !== address) throw Error("Wallet changed. Reconnect.");
  const job = await readEscrow(session, booking);
  let args = [job.id];
  if (action === "withdraw" && job.credit > 0n) args = [address];
  else if (!actions(role, address, booking, job).includes(action))
    throw Error("Action unavailable. Refresh the booking and wallet.");
  if (action === "fund") {
    const block = await provider.getBlock("latest");
    args = [bookingRef(booking.escrow.ref), booking.escrow.artisan, block.timestamp + 7 * 86400, { value: deposit }];
  }
  if (action === "resolve") {
    const amount = parseEther(award);
    if (amount < 0n || amount > job.amount) throw Error("Enter an award between 0 and " + formatEther(job.amount));
    args.push(amount);
  }
  const tx = await contract[action](...args);
  onHash(tx.hash);
  const receipt = await tx.wait(1, 120000);
  if (receipt?.status !== 1 || receipt.to !== deployment.address) throw Error("Check your transaction on BaseScan.");
  return receipt;
}
