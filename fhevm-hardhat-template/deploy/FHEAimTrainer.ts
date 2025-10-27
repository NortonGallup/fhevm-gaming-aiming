import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedFHEAimTrainer = await deploy("FHEAimTrainer", {
    from: deployer,
    args: [],
    log: true,
  });

  console.log(`FHEAimTrainer contract: `, deployedFHEAimTrainer.address);
};

export default func;
func.id = "deploy_fheAimTrainer";
func.tags = ["FHEAimTrainer"];

