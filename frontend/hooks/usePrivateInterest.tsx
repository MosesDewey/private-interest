"use client";

import { ethers } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FhevmInstance } from "../fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "../fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "../fhevm/GenericStringStorage";
import { PrivateInterestABI } from "../abi/PrivateInterestABI";
import { PrivateInterestAddresses } from "../abi/PrivateInterestAddresses";

type ClearValueType = { handle: string; clear: string | bigint | boolean };

function getDappByChainId(chainId: number | undefined) {
  if (!chainId) return { abi: PrivateInterestABI.abi } as const;
  const entry = PrivateInterestAddresses[chainId.toString() as keyof typeof PrivateInterestAddresses];
  if (!("address" in entry) || entry.address === ethers.ZeroAddress) return { abi: PrivateInterestABI.abi, chainId } as const;
  return { address: entry?.address as `0x${string}` | undefined, chainId: entry?.chainId ?? chainId, chainName: entry?.chainName, abi: PrivateInterestABI.abi } as const;
}

export const usePrivateInterest = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  eip1193Provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: React.RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: React.RefObject<(ethersSigner: ethers.JsonRpcSigner | undefined) => boolean>;
}) => {
  const { instance, fhevmDecryptionSignatureStorage, chainId, ethersSigner, ethersReadonlyProvider, sameChain, sameSigner } = parameters;

  const [interestHandle, setInterestHandle] = useState<string | undefined>(undefined);
  const [totalHandle, setTotalHandle] = useState<string | undefined>(undefined);
  const [clearInterest, setClearInterest] = useState<ClearValueType | undefined>(undefined);
  const [clearTotal, setClearTotal] = useState<ClearValueType | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [isComputing, setIsComputing] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [myRateBps, setMyRateBps] = useState<number | undefined>(undefined);
  const [myRateIsPersonal, setMyRateIsPersonal] = useState<boolean | undefined>(undefined);

  const ref = useRef<{ abi: typeof PrivateInterestABI.abi; address?: `0x${string}`; chainId?: number } | undefined>(undefined);
  const isRefreshingRef = useRef<boolean>(isRefreshing);
  const isDecryptingRef = useRef<boolean>(isDecrypting);
  const isComputingRef = useRef<boolean>(isComputing);

  const dapp = useMemo(() => {
    const c = getDappByChainId(chainId);
    ref.current = c as any;
    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => {
    if (!dapp) return undefined;
    // @ts-ignore
    return Boolean(dapp.address) && (dapp as any).address !== ethers.ZeroAddress;
  }, [dapp]);

  const canRefresh = useMemo(() => Boolean((dapp as any).address && ethersSigner && !isRefreshing), [
    // @ts-ignore
    dapp.address, ethersSigner, isRefreshing]);

  const canDecrypt = useMemo(() => Boolean((dapp as any).address && instance && ethersSigner && !isRefreshing && !isDecrypting && (interestHandle || totalHandle)), [
    // @ts-ignore
    dapp.address, instance, ethersSigner, isRefreshing, isDecrypting, interestHandle, totalHandle]);

  const canCompute = useMemo(() => Boolean((dapp as any).address && instance && ethersSigner && !isComputing), [
    // @ts-ignore
    dapp.address, instance, ethersSigner, isComputing]);

  const refresh = useCallback(() => {
    if (isRefreshingRef.current) return;
    // @ts-ignore
    if (!ref.current || !ref.current?.chainId || !ref.current?.address || !ethersSigner) {
      setInterestHandle(undefined);
      setTotalHandle(undefined);
      return;
    }
    isRefreshingRef.current = true;
    setIsRefreshing(true);
    // @ts-ignore
    const thisChainId = ref.current.chainId;
    // @ts-ignore
    const addr = ref.current.address!;
    // @ts-ignore
    const contract = new ethers.Contract(addr, ref.current.abi, ethersSigner);
    Promise.all([contract.getMyLastInterest(), contract.getMyLastTotal(), contract.getMyRateBps()])
      .then(([interest, total, rate]: [string, string, [number, boolean]]) => {
        if (sameChain.current(thisChainId) && addr === (ref.current as any)?.address) {
          setInterestHandle(interest);
          setTotalHandle(total);
          if (Array.isArray(rate) && rate.length === 2) {
            setMyRateBps(Number(rate[0]));
            setMyRateIsPersonal(Boolean(rate[1]));
          }
        }
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      })
      .catch((e: any) => {
        setMessage("❌ Unable to refresh data. Please check your connection and try again.");
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      });
  }, [ethersSigner, sameChain]);

  useEffect(() => { refresh(); }, [refresh]);

  const decrypt = useCallback(() => {
    if (isRefreshingRef.current || isDecryptingRef.current) return;
    // @ts-ignore
    if (!dapp.address || !instance || !ethersSigner || (!interestHandle && !totalHandle)) return;
    const thisChainId = chainId;
    // @ts-ignore
    const addr = dapp.address;
    const thisEthersSigner = ethersSigner;
    isDecryptingRef.current = true;
    setIsDecrypting(true);
    setMessage("🔓 Decrypting your results... Please wait.");
    const run = async () => {
      const isStale = () => addr !== (ref.current as any)?.address || !sameChain.current(thisChainId) || !sameSigner.current(thisEthersSigner);
      try {
        const sig = await FhevmDecryptionSignature.loadOrSign(
          instance!,
          [addr as `0x${string}`],
          ethersSigner!,
          fhevmDecryptionSignatureStorage
        );
        if (!sig) { setMessage("❌ Unable to create decryption signature. Please try again."); return; }
        if (isStale()) { setMessage("⚠️ Session changed. Please try again."); return; }
        const handles: { handle: string; contractAddress: `0x${string}` }[] = [];
        if (interestHandle && interestHandle !== ethers.ZeroHash) handles.push({ handle: interestHandle, contractAddress: addr as `0x${string}` });
        if (totalHandle && totalHandle !== ethers.ZeroHash) handles.push({ handle: totalHandle, contractAddress: addr as `0x${string}` });
        if (handles.length === 0) { setMessage("⚠️ No encrypted data to decrypt. Please calculate first."); return; }
        const res = await instance!.userDecrypt(
          handles,
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );
        if (isStale()) { setMessage("⚠️ Session changed. Please try again."); return; }
        if (interestHandle) setClearInterest({ handle: interestHandle, clear: res[interestHandle] });
        if (totalHandle) setClearTotal({ handle: totalHandle, clear: res[totalHandle] });
        setMessage("✅ Success! Your results have been decrypted.");
      } finally {
        isDecryptingRef.current = false;
        setIsDecrypting(false);
      }
    };
    run();
  }, [fhevmDecryptionSignatureStorage, ethersSigner, (dapp as any).address, instance, interestHandle, totalHandle, chainId, sameChain, sameSigner]);

  const compute = useCallback((params: { principal: number | bigint; time: number }) => {
    if (isRefreshingRef.current || isComputingRef.current) return;
    // @ts-ignore
    if (!dapp.address || !instance || !ethersSigner) return;
    const thisChainId = chainId;
    // @ts-ignore
    const addr = dapp.address;
    const thisEthersSigner = ethersSigner;
    const contract = new ethers.Contract(addr!, (dapp as any).abi, thisEthersSigner);
    isComputingRef.current = true;
    setIsComputing(true);
    setMessage("🔒 Encrypting your data and computing interest...");
    const run = async () => {
      const isStale = () => addr !== (ref.current as any)?.address || !sameChain.current(thisChainId) || !sameSigner.current(thisEthersSigner);
      try {
        await new Promise((r) => setTimeout(r, 100));
        const input = instance!.createEncryptedInput(addr!, thisEthersSigner!.address);
        input.add64(BigInt(params.principal));
        input.add32(params.time);
        const enc = await input.encrypt();
        if (isStale()) { setMessage("⚠️ Session changed. Please try again."); return; }
        const tx: ethers.TransactionResponse = await contract.compute(
          enc.handles[0],
          enc.handles[1],
          enc.inputProof
        );
        const receipt = await tx.wait();
        if (receipt?.status === 1) {
          setMessage("✅ Calculation complete! Click 'View Results' to see your interest.");
        } else {
          setMessage("⚠️ Transaction completed but status is uncertain. Please refresh.");
        }
        refresh();
      } catch (e: any) {
        const errorMsg = String(e);
        if (errorMsg.includes("user rejected")) {
          setMessage("❌ Transaction cancelled by user.");
        } else if (errorMsg.includes("insufficient funds")) {
          setMessage("❌ Insufficient funds for transaction.");
        } else {
          setMessage("❌ Calculation failed. Please check your inputs and try again.");
        }
      } finally {
        isComputingRef.current = false;
        setIsComputing(false);
      }
    };
    run();
  }, [ (dapp as any).address, (dapp as any).abi, instance, ethersSigner, chainId, sameChain, sameSigner, refresh]);

  const setMyRate = useCallback(async (newRateBps: number) => {
    // @ts-ignore
    if (!dapp.address || !ethersSigner) return;
    try {
      const addr = (dapp as any).address as `0x${string}`;
      const contract = new ethers.Contract(addr, (dapp as any).abi, ethersSigner);
      setMessage("⏳ Updating your interest rate...");
      const tx: ethers.TransactionResponse = await contract.setMyRateBps(newRateBps);
      await tx.wait();
      setMessage(`✅ Your custom rate (${(newRateBps / 100).toFixed(2)}%) has been set successfully!`);
      refresh();
    } catch (e: any) {
      const errorMsg = String(e);
      if (errorMsg.includes("user rejected")) {
        setMessage("❌ Rate update cancelled.");
      } else {
        setMessage("❌ Failed to update rate. Please try again.");
      }
    }
  }, [ethersSigner, (dapp as any).address, (dapp as any).abi, refresh]);

  const clearMyRate = useCallback(async () => {
    // @ts-ignore
    if (!dapp.address || !ethersSigner) return;
    try {
      const addr = (dapp as any).address as `0x${string}`;
      const contract = new ethers.Contract(addr, (dapp as any).abi, ethersSigner);
      setMessage("⏳ Resetting to default rate...");
      const tx: ethers.TransactionResponse = await contract.clearMyRateBps();
      await tx.wait();
      setMessage("✅ Successfully reset to system default rate!");
      refresh();
    } catch (e: any) {
      const errorMsg = String(e);
      if (errorMsg.includes("user rejected")) {
        setMessage("❌ Reset cancelled.");
      } else {
        setMessage("❌ Failed to reset rate. Please try again.");
      }
    }
  }, [ethersSigner, (dapp as any).address, (dapp as any).abi, refresh]);

  return {
    contractAddress: (dapp as any).address as `0x${string}` | undefined,
    isDeployed,
    canRefresh,
    canDecrypt,
    canCompute,
    refresh,
    decrypt,
    compute,
    interestHandle,
    totalHandle,
    clearInterest: clearInterest?.clear,
    clearTotal: clearTotal?.clear,
    isRefreshing,
    isDecrypting,
    isComputing,
    message,
    myRateBps,
    myRateIsPersonal,
    setMyRate,
    clearMyRate,
  } as const;
};
