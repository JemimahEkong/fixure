import { getAddress, isAddress, verifyMessage, ZeroAddress, zeroPadBytes } from "ethers";
import deployment from "../../../contracts/base-sepolia.json";

export { deployment };

export function bookingRef(id) {
  return zeroPadBytes("0x" + id.replaceAll("-", ""), 32);
}

export function walletMessage(id, role) {
  return [
    "Link my wallet to Fixure test escrow",
    deployment.network + " (" + deployment.chainId + ")",
    "Contract " + deployment.address,
    "Booking " + id,
    "Role " + role,
    "This signature does not transfer funds.",
  ].join("\n");
}

export function checkLink(id, role, address, signature) {
  if (!["artisan", "customer"].includes(role) || !isAddress(address)) return false;
  const account = getAddress(address);
  if ([ZeroAddress, deployment.address, deployment.arbitrator].includes(account)) return false;
  try {
    return verifyMessage(walletMessage(id, role), signature) === account;
  } catch {
    return false;
  }
}
