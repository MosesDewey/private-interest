import type { FhevmInstance } from "../../fhevmTypes";

type Metadata = {
  ACLAddress: `0x${string}`;
  InputVerifierAddress: `0x${string}`;
  KMSVerifierAddress: `0x${string}`;
};

export async function fhevmMockCreateInstance(parameters: {
  rpcUrl: string;
  chainId: number;
  metadata: Metadata;
}): Promise<FhevmInstance> {
  throw new Error(
    "fhevmMockCreateInstance is not available in this build. Use the Relayer SDK path or run against a supported environment."
  );
}


