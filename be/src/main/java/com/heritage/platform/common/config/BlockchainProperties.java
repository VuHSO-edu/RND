package com.heritage.platform.common.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "heritage.blockchain")
public class BlockchainProperties {

    /**
     * Bật/tắt kết nối On-chain thực tế
     */
    private boolean enabled = true;

    /**
     * Đường dẫn RPC Node của mạng Polygon Amoy Testnet
     */
    private String rpcUrl = "https://rpc-amoy.polygon.technology";

    /**
     * Chain ID của mạng Polygon Amoy (80002)
     */
    private Long chainId = 80002L;

    /**
     * Địa chỉ Smart Contract HeritageRegistry đã deploy
     */
    private String contractAddress = "0x153A04838B422896695B4223A25a62B28B478546";

    /**
     * Khóa bí mật (Private Key) của ví Gasless Relayer hệ thống
     */
    private String relayerPrivateKey = "0x4f3edf983ac636a65a842ce7c78d9aa706d3b113bce9c46f30d7d21715b23b1d";

    /**
     * Giá gas (Gwei) cho mạng Polygon Amoy
     */
    private Long gasPriceGwei = 35L;

    /**
     * Giới hạn gas limit cho mỗi giao dịch registerBatch
     */
    private Long gasLimit = 300000L;

    /**
     * Tiền tố URL trình duyệt khối PolygonScan để người dùng click xem
     */
    private String explorerTxUrl = "https://amoy.polygonscan.com/tx/";
}
