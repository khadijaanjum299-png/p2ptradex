// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title P2PTradeX
 * @notice Gas-optimized decentralized peer-to-peer asset trading marketplace
 * @dev Uses checks-effects-interactions pattern, packed structs, and minimal storage writes
 */
contract P2PTradeX {

    // ============ Errors (Gas efficient vs string revert) ============
    error NotOwner();
    error AssetNotListed();
    error AssetAlreadyListed();
    error InsufficientPayment();
    error TransferFailed();
    error InvalidPrice();
    error ZeroAddress();
    error NotListedForSale();
    error SelfPurchase();
    error AssetNotFound();

    // ============ Events ============
    event AssetListed(
        uint256 indexed id,
        address indexed owner,
        uint256 price,
        bytes32 metadataHash,
        string cid
    );

    event AssetPurchased(
        uint256 indexed id,
        address indexed buyer,
        address indexed seller,
        uint256 price
    );

    event AssetCancelled(
        uint256 indexed id,
        address indexed owner
    );

    event OwnershipTransferred(
        uint256 indexed id,
        address indexed previousOwner,
        address indexed newOwner
    );

    event FundsWithdrawn(
        address indexed seller,
        uint256 amount
    );

    // ============ Structs (Packed for gas optimization) ============
    // Slot 1: owner (20) + isListed (1) + padding (11) = 32 bytes
    // Slot 2: price (32) = 32 bytes
    // Slot 3: metadataHash (32) = 32 bytes
    struct Asset {
        address owner;
        bool isListed;
        uint256 price;
        bytes32 metadataHash;
    }

    // ============ State Variables ============
    uint256 public assetCounter; // Starts at 0, increments
    uint256 public constant PLATFORM_FEE_BPS = 250; // 2.5% in basis points
    address public immutable feeRecipient;

    // assetId => Asset
    mapping(uint256 => Asset) public assets;
    // seller => pendingWithdrawals (escrow pattern)
    mapping(address => uint256) public pendingWithdrawals;
    // user => assetIds[] (gas: track off-chain, but useful for UI)
    mapping(address => uint256[]) public userAssets;

    // ============ Modifiers ============
    modifier onlyAssetOwner(uint256 _assetId) {
        if (assets[_assetId].owner != msg.sender) revert NotOwner();
        _;
    }

    modifier assetExists(uint256 _assetId) {
        if (_assetId == 0 || _assetId > assetCounter) revert AssetNotFound();
        _;
    }

    // ============ Constructor ============
    constructor(address _feeRecipient) {
        if (_feeRecipient == address(0)) revert ZeroAddress();
        feeRecipient = _feeRecipient;
    }

    // ============ Core Functions ============

    /**
     * @notice List a new asset for sale
     * @param _price Price in wei
     * @param _metadataHash IPFS or content hash
     * @param _cid IPFS content identifier
     * @return assetId The ID of the newly created asset
     */
    function listAsset(uint256 _price, bytes32 _metadataHash, string calldata _cid) external returns (uint256 assetId) {
        if (_price == 0) revert InvalidPrice();
        if (_metadataHash == bytes32(0)) revert InvalidPrice(); // Reuse error for zero hash
        if (bytes(_cid).length == 0) revert InvalidPrice(); // Reuse error for empty cid

        unchecked { ++assetCounter; } // Gas: unchecked increment
        assetId = assetCounter;

        // Effects: write to storage once
        assets[assetId] = Asset({
            owner: msg.sender,
            isListed: true,
            price: _price,
            metadataHash: _metadataHash
        });

        userAssets[msg.sender].push(assetId);

        emit AssetListed(assetId, msg.sender, _price, _metadataHash, _cid);
    }

    /**
     * @notice Buy a listed asset
     * @param _assetId ID of the asset to purchase
     * @dev Uses escrow pattern: funds held in contract, seller withdraws later
     */
    function buyAsset(uint256 _assetId) external payable assetExists(_assetId) {
        Asset storage asset = assets[_assetId]; // Gas: storage pointer

        // Checks
        if (!asset.isListed) revert AssetNotListed();
        if (asset.owner == msg.sender) revert SelfPurchase();
        if (msg.value < asset.price) revert InsufficientPayment();

        address seller = asset.owner;
        uint256 price = asset.price;

        // Effects: update state before interactions
        asset.isListed = false;
        asset.owner = msg.sender;

        // Calculate fee (gas: avoid division where possible, use basis points)
        uint256 fee = (price * PLATFORM_FEE_BPS) / 10000;
        uint256 sellerProceeds = price - fee;

        // Update pending withdrawals (escrow)
        pendingWithdrawals[seller] += sellerProceeds;
        pendingWithdrawals[feeRecipient] += fee;

        // Transfer asset ownership tracking
        _removeUserAsset(seller, _assetId);
        userAssets[msg.sender].push(_assetId);

        // Refund excess payment
        if (msg.value > price) {
            (bool refundSuccess, ) = payable(msg.sender).call{value: msg.value - price}("");
            if (!refundSuccess) revert TransferFailed();
        }

        // Interactions: external calls last
        emit AssetPurchased(_assetId, msg.sender, seller, price);
        emit OwnershipTransferred(_assetId, seller, msg.sender);
    }

    /**
     * @notice Cancel a listing
     * @param _assetId ID of the asset to delist
     */
    function cancelListing(uint256 _assetId) external onlyAssetOwner(_assetId) assetExists(_assetId) {
        Asset storage asset = assets[_assetId];

        if (!asset.isListed) revert AssetNotListed();

        asset.isListed = false;

        emit AssetCancelled(_assetId, msg.sender);
    }

    /**
     * @notice Withdraw accumulated funds from sales
     */
    function withdraw() external {
        uint256 amount = pendingWithdrawals[msg.sender];
        if (amount == 0) revert InsufficientPayment(); // Reuse error

        // Effects: zero out before transfer (reentrancy protection)
        pendingWithdrawals[msg.sender] = 0;

        // Interactions
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        if (!success) revert TransferFailed();

        emit FundsWithdrawn(msg.sender, amount);
    }

    // ============ View Functions ============

    function getAsset(uint256 _assetId) external view returns (Asset memory) {
        if (_assetId == 0 || _assetId > assetCounter) revert AssetNotFound();
        return assets[_assetId];
    }

    function getUserAssets(address _user) external view returns (uint256[] memory) {
        return userAssets[_user];
    }

    function getPendingWithdrawal(address _user) external view returns (uint256) {
        return pendingWithdrawals[_user];
    }

    // ============ Internal Functions ============

    function _removeUserAsset(address _user, uint256 _assetId) internal {
        uint256[] storage userAssetList = userAssets[_user];
        uint256 length = userAssetList.length;

        for (uint256 i; i < length; ) {
            if (userAssetList[i] == _assetId) {
                // Swap with last and pop (gas efficient removal)
                userAssetList[i] = userAssetList[length - 1];
                userAssetList.pop();
                break;
            }
            unchecked { ++i; }
        }
    }

    // ============ Fallback ============
    receive() external payable {
        revert("Direct deposits not allowed");
    }
}
