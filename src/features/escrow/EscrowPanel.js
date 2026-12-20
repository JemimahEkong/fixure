"use client";

import { useEffect, useState } from "react";
import { formatEther } from "ethers";
import { Wallet } from "lucide-react";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import { checkLink, deployment, walletMessage } from "./terms";
import { actions, connect, deposit, explorer, readEscrow, send } from "./wallet";

const titles = ["Awaiting deposit", "Funded", "Work started", "Awaiting release", "Disputed", "Settled"];
const labels = {
  fund: "Deposit " + formatEther(deposit) + " test ETH", start: "Start escrow job",
  submit: "Submit work for release", approve: "Release to artisan", refund: "Refund customer",
  dispute: "Open escrow dispute", resolve: "Settle dispute", withdraw: "Withdraw all credits",
};
const button = "btn btn-outline !min-h-[40px] !py-2 text-xs disabled:opacity-50";

export default function EscrowPanel({ bookings, role, refresh }) {
  const [session, setSession] = useState(null);
  const [selected, setSelected] = useState("");
  const [snapshot, setSnapshot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [hash, setHash] = useState("");
  const [award, setAward] = useState("");
  const eligible = bookings.filter(b =>
    b.escrow?.customer || b.escrow?.artisan || (b.status === "CONFIRMED" && b.quote),
  );
  const booking = eligible.find(b => b.id === selected) || eligible[0];
  const address = session?.address;
  const link = booking?.escrow;
  const job = snapshot?.booking === booking && snapshot?.session === session ? snapshot?.job : null;
  const available = actions(role, address, booking, job);
  const connected = role === "admin" ? deployment.arbitrator : link?.[role];

  useEffect(() => {
    const wallet = window.ethereum;
    function reset() {
      setSession(null);
      setSnapshot(null);
      setMessage("Wallet changed. Reconnect to continue.");
    }
    wallet?.on?.("accountsChanged", reset);
    wallet?.on?.("chainChanged", reset);
    return () => {
      wallet?.removeListener?.("accountsChanged", reset);
      wallet?.removeListener?.("chainChanged", reset);
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;
    readEscrow(session, booking).then(data => {
      if (active) setSnapshot({ session, booking, job: data });
    }).catch(error => {
      if (active) setMessage(error.shortMessage || error.message);
    });
    return () => { active = false; };
  }, [session, booking]);

  async function run(action) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      if (action === "connect") {
        setSession(await connect(window.ethereum));
        setMessage("");
      } else if (action === "refresh") {
        await refresh();
        setSession(current => current === session ? { ...session } : current);
      } else if (action === "link") {
        if ([deployment.arbitrator, link?.customer, link?.artisan].includes(address))
          throw Error("Choose a separate wallet for each participant and the arbitrator.");
        const signature = await session.signer.signMessage(walletMessage(booking.id, role));
        if (!checkLink(booking.id, role, address, signature)) throw Error("Wallet signature did not match.");
        await marketplace.linkWallet(booking.id, { role, address, signature });
        await refresh();
        setMessage("Wallet linked.");
      } else {
        setHash("");
        setMessage("Review the transaction in your wallet.");
        await send(session, role, booking, action, award, tx => {
          setHash(tx);
          setMessage("Waiting for Base Sepolia confirmation…");
        });
        setSession(current => current === session ? { ...session } : current);
        setAward("");
        setMessage("Transaction confirmed on Base Sepolia.");
      }
    } catch (error) {
      setMessage(error.code === 4001 || error.code === "ACTION_REJECTED"
        ? "Wallet request declined." : (error.shortMessage || error.message).slice(0, 220));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Testnet escrow" className="mt-6 rounded-[24px] border-2 border-navy bg-white p-5 text-sm text-navy shadow-brutal-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold"><Wallet size={20}/> Booking escrow</h2>
        <a href={explorer + "/address/" + deployment.address} target="_blank" rel="noreferrer" className="chip bg-teal-soft">Base Sepolia ↗</a>
      </div>
      <p className="my-3 text-xs leading-5 text-muted">Test ETH only. This demo tracks escrow separately from job progress and never pays the naira invoice.</p>
      <button className={button} disabled={busy} onClick={() => run(session ? "refresh" : "connect")}>
        {session ? "Refresh escrow" : "Connect wallet"}
      </button>
      {session && <>
        <p className="mt-3 break-all font-mono text-xs">Connected · {address}</p>
        {job?.credit > 0n && <div className="mt-3 flex flex-wrap items-center gap-3">
          {formatEther(job.credit)} test ETH available across all bookings
          <button disabled={busy} className={button} onClick={() => run("withdraw")}>{labels.withdraw}</button>
        </div>}
        {!booking ? <p className="mt-3">Approve a quote to make a confirmed booking available here.</p> : <>
          <select aria-label="Escrow booking" disabled={busy} className="my-3 w-full rounded-xl border border-navy/30 p-3"
            value={booking.id} onChange={event => { setSelected(event.target.value); setHash(""); setMessage(""); setAward(""); }}>
            {eligible.map(b => <option key={b.id} value={b.id}>{b.serviceType || b.serviceCategory} · {b.id.slice(-10)} · {b.status.replaceAll("_", " ")}</option>)}
          </select>
          <p className="break-all text-xs">Customer · {link?.customer || "Waiting for wallet"}</p>
          <p className="mb-3 break-all text-xs">Artisan · {link?.artisan || "Waiting for wallet"}</p>
          {getMode() === "mock" && <p className="mb-3 text-xs text-muted">Demo accounts share bookings in this browser. Refresh after switching roles.</p>}
          {!connected && booking.status === "CONFIRMED" && <>
            <p className="mb-2">Each party signs once to link a permanent wallet for this booking.</p>
            <button disabled={busy} className={button} onClick={() => run("link")}>Link {role} wallet</button>
          </>}
          {connected && connected !== address && <p className="break-all">Switch to {connected} to act as {role}.</p>}
          {job?.id && <div className="mt-3 rounded-xl bg-teal-soft p-4">
            <strong>{titles[job.state]} {job.amount > 0n && " · " + formatEther(job.amount) + " test ETH"}</strong>
            {available.includes("fund") && <p>Verify the artisan address above. Dispatch deadline is seven days from deposit.</p>}
            {job.state === 3 && role === "customer" && <p>Release is final. Open a dispute before releasing if the work is incomplete.</p>}
            {job.state === 1 && <p>Start before {new Date(job.startBy * 1000).toLocaleString()} or refund the customer.</p>}
            {job.state === 4 && <p>Only the contract arbitrator can allocate this deposit.</p>}
            {job.state === 5 && <p>Settlement is final. Withdraw any available credits above.</p>}
            {available.includes("resolve") && <label className="my-2 block">Artisan share in test ETH. Customer receives the rest.
              <input className="block w-full rounded-xl bg-white p-2" inputMode="decimal" value={award} onChange={e => setAward(e.target.value)} />
            </label>}
            <div className="mt-2 flex flex-wrap gap-2">{available.map(action =>
              <button className={button} key={action} disabled={busy || (action === "resolve" && !award)}
                onClick={() => run(action)}>{labels[action]}</button>)}</div>
          </div>}
        </>}
      </>}
      <p role="status" className="mt-2 break-words font-semibold">{message || (busy ? "Working…" : "")}</p>
      {hash && <a target="_blank" rel="noreferrer" className="underline" href={explorer + "/tx/" + hash}>View transaction ↗</a>}
    </section>
  );
}
