import { task } from "hardhat/config";

export default task("compute", "Compute interest for a demo principal/time")
  .addParam("principal", "Principal amount (number)")
  .addParam("time", "Time/integer duration")
  .setAction(async (args, hre) => {
    const [signer] = await hre.ethers.getSigners();

    const deployments = await hre.deployments.all();
    const dep = deployments["PrivateInterest"];
    if (!dep) throw new Error("PrivateInterest is not deployed");

    const contract = await hre.ethers.getContractAt(
      dep.abi,
      dep.address,
      signer
    );

    // Use FHEVM external API from plugin when running against hardhat node
    const input = await hre.fhevm.createEncryptedInput(dep.address, signer.address);
    input.add64(BigInt(args.principal));
    input.add32(Number(args.time));
    const enc = await input.encrypt();

    const tx = await contract.compute(enc.handles[0], enc.handles[1], enc.inputProof);
    await tx.wait();

    console.log("compute() sent:", tx.hash);
  });
