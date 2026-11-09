// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title HeritageRegistry
 * @dev Smart Contract bảo chứng di sản văn hóa và làng nghề truyền thống Việt Nam
 * Lưu trữ bất biến mã băm gốc Merkle Root của các lô tác phẩm thủ công mỹ nghệ
 */
contract HeritageRegistry {
    address public immutable owner;

    struct BatchRecord {
        bytes32 merkleRoot;
        string batchCode;
        string villageSlug;
        uint256 itemCount;
        uint256 timestamp;
        uint256 blockNumber;
    }

    // Mapping từ batchCode sang thông tin lô di sản
    mapping(string => BatchRecord) public batches;

    event BatchRegistered(
        string indexed batchCode,
        bytes32 indexed merkleRoot,
        string villageSlug,
        uint256 itemCount,
        uint256 timestamp,
        address indexed relayer
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "HeritageRegistry: Chi danh cho Relayer he thong");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * Ghi nhận một lô tác phẩm thủ công mỹ nghệ lên chuỗi khối Polygon
     */
    function registerBatch(
        string calldata batchCode,
        bytes32 merkleRoot,
        string calldata villageSlug,
        uint256 itemCount
    ) external onlyOwner {
        require(bytes(batchCode).length > 0, "HeritageRegistry: batchCode khong duoc de trong");
        require(merkleRoot != bytes32(0), "HeritageRegistry: Merkle Root khong hop le");
        require(batches[batchCode].timestamp == 0, "HeritageRegistry: Lo san pham da duoc bao chung");

        batches[batchCode] = BatchRecord({
            merkleRoot: merkleRoot,
            batchCode: batchCode,
            villageSlug: villageSlug,
            itemCount: itemCount,
            timestamp: block.timestamp,
            blockNumber: block.number
        });

        emit BatchRegistered(batchCode, merkleRoot, villageSlug, itemCount, block.timestamp, msg.sender);
    }

    /**
     * Đối soát tính xác thực của một Hộ Chiếu con với Merkle Root on-chain
     */
    function verifyPassportProof(
        bytes32 leaf,
        bytes32[] calldata proof,
        bytes32 root
    ) external pure returns (bool) {
        bytes32 computedHash = leaf;
        for (uint256 i = 0; i < proof.length; i++) {
            bytes32 proofElement = proof[i];
            if (computedHash <= proofElement) {
                computedHash = keccak256(abi.encodePacked(computedHash, proofElement));
            } else {
                computedHash = keccak256(abi.encodePacked(proofElement, computedHash));
            }
        }
        return computedHash == root;
    }

    /**
     * Tra cứu thông tin lô tác phẩm đã bảo chứng
     */
    function getBatch(string calldata batchCode) external view returns (
        bytes32 merkleRoot,
        string memory villageSlug,
        uint256 itemCount,
        uint256 timestamp,
        uint256 blockNumber
    ) {
        BatchRecord memory b = batches[batchCode];
        require(b.timestamp > 0, "HeritageRegistry: Khong tim thay lo san pham");
        return (b.merkleRoot, b.villageSlug, b.itemCount, b.timestamp, b.blockNumber);
    }
}
