import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const deployTaskManager: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  await deploy("TaskManager", {
    from: deployer,
    args: [],
    log: true,
    autoMine: true,
  });
};

export default deployTaskManager;
deployTaskManager.tags = ["TaskManager"];
