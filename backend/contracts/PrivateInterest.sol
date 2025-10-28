// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, euint64, externalEuint32, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title PrivateInterest — Privacy-preserving interest calculator using FHEVM
/// @notice Mirrors Zama template style: external encrypted inputs + inputProof, FHE.fromExternal, ACL via allow/allowThis, return encrypted handles for frontend userDecrypt.
contract PrivateInterest is SepoliaConfig {
    // Configurable public rate in basis points (bps). Example: 500 = 5.00%
    uint32 public rateBps = 500;

    // Optional per-user custom rate (bps)
    mapping(address => uint32) private _userRateBps;
    mapping(address => bool) private _userHasRate;

    // Latest computed encrypted outputs per user
    // These are stored to be retrieved by frontend and decrypted locally
    mapping(address => euint64) private _lastInterest; // encrypted interest
    mapping(address => euint64) private _lastTotal;    // encrypted total (principal + interest)

    /// @notice Update global interest rate in basis points (admin/demo purpose). Public plaintext.
    function setRateBps(uint32 newRateBps) external {
        // For demo simplicity; add auth in production
        rateBps = newRateBps;
    }

    /// @notice Set caller's personal interest rate in basis points (overrides global)
    function setMyRateBps(uint32 newRateBps) external {
        _userRateBps[msg.sender] = newRateBps;
        _userHasRate[msg.sender] = true;
    }

    /// @notice Clear caller's personal interest rate (fallback to global)
    function clearMyRateBps() external {
        delete _userRateBps[msg.sender];
        _userHasRate[msg.sender] = false;
    }

    /// @notice Compute interest and total using encrypted principal and time.
    /// @dev Uses the same external encrypted input + inputProof pattern as template.
    /// principal and time are encrypted off-chain and passed as handles; proof is verified by FHE core.
    function compute(
        externalEuint64 principalEnc,
        externalEuint32 timeEnc,
        bytes calldata inputProof
    ) external {
        // Bring encrypted inputs on-chain
        euint64 principal = FHE.fromExternal(principalEnc, inputProof);
        euint32 time = FHE.fromExternal(timeEnc, inputProof);

        // Select effective rate: personal if set, otherwise global
        uint32 effectiveRate = _userHasRate[msg.sender] ? _userRateBps[msg.sender] : rateBps;

        // interest = principal * effectiveRate * time / (10000)
        // Cast to euint64 for safe mul across sizes
        euint64 time64 = FHE.asEuint64(time);
        euint64 rate64 = FHE.asEuint64(FHE.asEuint32(effectiveRate));

        euint64 p_mul_rate = FHE.mul(principal, rate64);
        euint64 p_mul_rate_mul_time = FHE.mul(p_mul_rate, time64);
        euint64 interest = FHE.div(p_mul_rate_mul_time, 10000);

        euint64 total = FHE.add(principal, interest);

        _lastInterest[msg.sender] = interest;
        _lastTotal[msg.sender] = total;

        // ACL: allow contract and caller to read their results
        FHE.allowThis(_lastInterest[msg.sender]);
        FHE.allowThis(_lastTotal[msg.sender]);
        FHE.allow(_lastInterest[msg.sender], msg.sender);
        FHE.allow(_lastTotal[msg.sender], msg.sender);
    }

    /// @notice Returns last encrypted interest handle for caller
    function getMyLastInterest() external view returns (euint64) {
        return _lastInterest[msg.sender];
    }

    /// @notice Returns last encrypted total handle for caller
    function getMyLastTotal() external view returns (euint64) {
        return _lastTotal[msg.sender];
    }

    /// @notice Returns caller's effective rate and whether it is personal
    function getMyRateBps() external view returns (uint32 rate, bool isPersonal) {
        if (_userHasRate[msg.sender]) {
            return (_userRateBps[msg.sender], true);
        }
        return (rateBps, false);
    }
}
