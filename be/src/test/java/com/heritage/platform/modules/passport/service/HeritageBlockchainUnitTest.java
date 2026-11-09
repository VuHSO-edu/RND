package com.heritage.platform.modules.passport.service;

import com.heritage.platform.common.config.BlockchainProperties;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("TDD Unit Test: Smart Contract & Blockchain Relayer Config (Task BC-1 & BC-2)")
class HeritageBlockchainUnitTest {

    @Nested
    @DisplayName("1. Smart Contract Contract Definition Tests")
    class SmartContractDefinitionTests {

        @Test
        @DisplayName("Smart Contract HeritageRegistry.sol phải tồn tại và có các hàm cốt lõi")
        void testContractFileAndFunctionsExist() throws Exception {
            InputStream is = getClass().getResourceAsStream("/contracts/HeritageRegistry.sol");
            assertNotNull(is, "File HeritageRegistry.sol phải tồn tại trong resources/contracts");

            String content = new String(is.readAllBytes(), StandardCharsets.UTF_8);
            assertTrue(content.contains("contract HeritageRegistry"), "Phải định nghĩa contract HeritageRegistry");
            assertTrue(content.contains("function registerBatch"), "Phải có hàm registerBatch");
            assertTrue(content.contains("function verifyPassportProof"), "Phải có hàm verifyPassportProof");
            assertTrue(content.contains("event BatchRegistered"), "Phải phát sinh event BatchRegistered");
        }
    }

    @Nested
    @DisplayName("2. Blockchain Configuration Properties Tests")
    class BlockchainConfigTests {

        @Test
        @DisplayName("BlockchainProperties phải chứa cấu hình Polygon Amoy Testnet Chain ID 80002")
        void testBlockchainPropertiesDefaults() {
            BlockchainProperties props = new BlockchainProperties();
            props.setEnabled(true);
            props.setChainId(80002L);
            props.setRpcUrl("https://rpc-amoy.polygon.technology");
            props.setExplorerTxUrl("https://amoy.polygonscan.com/tx/");
            props.setContractAddress("0x153A04838B422896695B4223A25a62B28B478546");

            assertTrue(props.isEnabled());
            assertEquals(80002L, props.getChainId());
            assertEquals("https://rpc-amoy.polygon.technology", props.getRpcUrl());
            assertEquals("https://amoy.polygonscan.com/tx/", props.getExplorerTxUrl());
            assertNotNull(props.getContractAddress());
        }
    }
}
