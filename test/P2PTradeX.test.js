const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("P2PTradeX", function () {
  let p2pTradeX, owner, seller, buyer, feeRecipient;
  const PLATFORM_FEE_BPS = 250; // 2.5%

  beforeEach(async function () {
    [owner, seller, buyer, feeRecipient] = await ethers.getSigners();

    const P2PTradeX = await ethers.getContractFactory("P2PTradeX");
    p2pTradeX = await P2PTradeX.deploy(feeRecipient.address);
    await p2pTradeX.deployed();
  });

  describe("Deployment", function () {
    it("Should set the correct fee recipient", async function () {
      expect(await p2pTradeX.feeRecipient()).to.equal(feeRecipient.address);
    });

    it("Should start with assetCounter = 0", async function () {
      expect(await p2pTradeX.assetCounter()).to.equal(0);
    });
  });

  describe("listAsset", function () {
    it("Should list an asset successfully", async function () {
      const price = ethers.utils.parseEther("1");
      const metadataHash = ethers.utils.formatBytes32String("ipfs://QmTest");

      await expect(p2pTradeX.connect(seller).listAsset(price, metadataHash, "QmTestCID"))
        .to.emit(p2pTradeX, "AssetListed")
        .withArgs(1, seller.address, price, metadataHash, "QmTestCID");

      const asset = await p2pTradeX.getAsset(1);
      expect(asset.owner).to.equal(seller.address);
      expect(asset.isListed).to.equal(true);
      expect(asset.price).to.equal(price);
    });

    it("Should revert with zero price", async function () {
      const metadataHash = ethers.utils.formatBytes32String("ipfs://QmTest");
      await expect(
        p2pTradeX.connect(seller).listAsset(0, metadataHash, "QmTestCID")
      ).to.be.revertedWithCustomError(p2pTradeX, "InvalidPrice");
    });
  });

  describe("buyAsset", function () {
    beforeEach(async function () {
      const price = ethers.utils.parseEther("1");
      const metadataHash = ethers.utils.formatBytes32String("ipfs://QmTest");
      await p2pTradeX.connect(seller).listAsset(price, metadataHash, "QmTestCID");
    });

    it("Should purchase an asset successfully", async function () {
      const price = ethers.utils.parseEther("1");

      await expect(
        p2pTradeX.connect(buyer).buyAsset(1, { value: price })
      )
        .to.emit(p2pTradeX, "AssetPurchased")
        .withArgs(1, buyer.address, seller.address, price)
        .to.emit(p2pTradeX, "OwnershipTransferred")
        .withArgs(1, seller.address, buyer.address);

      const asset = await p2pTradeX.getAsset(1);
      expect(asset.owner).to.equal(buyer.address);
      expect(asset.isListed).to.equal(false);
    });

    it("Should hold funds in escrow", async function () {
      const price = ethers.utils.parseEther("1");
      const fee = price.mul(PLATFORM_FEE_BPS).div(10000);
      const proceeds = price.sub(fee);

      await p2pTradeX.connect(buyer).buyAsset(1, { value: price });

      expect(await p2pTradeX.pendingWithdrawals(seller.address)).to.equal(proceeds);
      expect(await p2pTradeX.pendingWithdrawals(feeRecipient.address)).to.equal(fee);
    });

    it("Should revert if insufficient payment", async function () {
      await expect(
        p2pTradeX.connect(buyer).buyAsset(1, { value: ethers.utils.parseEther("0.5") })
      ).to.be.revertedWithCustomError(p2pTradeX, "InsufficientPayment");
    });

    it("Should revert self-purchase", async function () {
      await expect(
        p2pTradeX.connect(seller).buyAsset(1, { value: ethers.utils.parseEther("1") })
      ).to.be.revertedWithCustomError(p2pTradeX, "SelfPurchase");
    });
  });

  describe("cancelListing", function () {
    beforeEach(async function () {
      const price = ethers.utils.parseEther("1");
      const metadataHash = ethers.utils.formatBytes32String("ipfs://QmTest");
      await p2pTradeX.connect(seller).listAsset(price, metadataHash, "QmTestCID");
    });

    it("Should cancel listing by owner", async function () {
      await expect(p2pTradeX.connect(seller).cancelListing(1))
        .to.emit(p2pTradeX, "AssetCancelled")
        .withArgs(1, seller.address);

      const asset = await p2pTradeX.getAsset(1);
      expect(asset.isListed).to.equal(false);
    });

    it("Should revert if not owner", async function () {
      await expect(
        p2pTradeX.connect(buyer).cancelListing(1)
      ).to.be.revertedWithCustomError(p2pTradeX, "NotOwner");
    });
  });

  describe("withdraw", function () {
    beforeEach(async function () {
      const price = ethers.utils.parseEther("1");
      const metadataHash = ethers.utils.formatBytes32String("ipfs://QmTest");
      await p2pTradeX.connect(seller).listAsset(price, metadataHash, "QmTestCID");
      await p2pTradeX.connect(buyer).buyAsset(1, { value: price });
    });

    it("Should allow seller to withdraw", async function () {
      const proceeds = await p2pTradeX.pendingWithdrawals(seller.address);
      expect(proceeds).to.be.gt(0);

      const balanceBefore = await seller.getBalance();
      await p2pTradeX.connect(seller).withdraw();
      const balanceAfter = await seller.getBalance();

      expect(balanceAfter).to.be.gt(balanceBefore);
      expect(await p2pTradeX.pendingWithdrawals(seller.address)).to.equal(0);
    });
  });
});
