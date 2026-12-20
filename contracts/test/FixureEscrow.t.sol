// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {FixureEscrow} from "../src/FixureEscrow.sol";

interface Vm {
    function prank(address) external;
    function deal(address, uint256) external;
    function warp(uint256) external;
    function expectRevert(bytes4) external;
}

contract FixureEscrowTest {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address constant ARTISAN = address(0xA11CE);
    address constant RESOLVER = address(0xBEEF);
    bytes32 constant REF = bytes32(uint256(42));
    FixureEscrow escrow;
    bytes32 id;
    uint256 deadline;

    function setUp() public {
        escrow = new FixureEscrow(RESOLVER);
        deadline = block.timestamp + 1 days;
        id = escrow.fund{value: 1 ether}(REF, ARTISAN, deadline);
    }

    function startJob() internal {
        vm.prank(ARTISAN);
        escrow.start(id);
    }

    function submitJob() internal {
        startJob();
        vm.prank(ARTISAN);
        escrow.submit(id);
    }

    function testPaymentOnce() public {
        submitJob();
        escrow.approve(id);
        vm.expectRevert(FixureEscrow.InvalidState.selector);
        escrow.approve(id);
        vm.prank(ARTISAN);
        escrow.withdraw(payable(ARTISAN));
        assert(ARTISAN.balance == 1 ether && address(escrow).balance == 0);
        vm.expectRevert(FixureEscrow.InvalidState.selector);
        vm.prank(ARTISAN);
        escrow.withdraw(payable(ARTISAN));
    }

    function testCancellationAndFailedWithdrawal() public {
        escrow.refund(id);
        vm.expectRevert(FixureEscrow.TransferFailed.selector);
        escrow.withdraw(payable(address(this)));
        assert(escrow.credits(address(this)) == 1 ether);
        vm.expectRevert(FixureEscrow.InvalidState.selector);
        escrow.fund{value: 1 ether}(REF, ARTISAN, deadline);
    }

    function testSeparateCustomers() public {
        address other = address(1234);
        vm.deal(other, 2 ether);
        vm.prank(other);
        bytes32 second = escrow.fund{value: 2 ether}(REF, ARTISAN, deadline);
        assert(second != id);
        escrow.refund(id);
        assert(escrow.credits(other) == 0 && escrow.credits(address(this)) == 1 ether);
    }

    function testExpiry() public {
        vm.expectRevert(FixureEscrow.Unauthorized.selector);
        vm.prank(address(99));
        escrow.refund(id);
        vm.warp(deadline);
        vm.expectRevert(FixureEscrow.InvalidState.selector);
        startJob();
        vm.prank(address(99));
        escrow.refund(id);
        assert(escrow.credits(address(this)) == 1 ether);
    }

    function testConsent() public {
        vm.expectRevert(FixureEscrow.Unauthorized.selector);
        escrow.start(id);
        startJob();
        vm.expectRevert(FixureEscrow.Unauthorized.selector);
        escrow.refund(id);
        vm.expectRevert(FixureEscrow.InvalidState.selector);
        escrow.approve(id);
        vm.prank(ARTISAN);
        escrow.submit(id);
        vm.expectRevert(FixureEscrow.Unauthorized.selector);
        vm.prank(ARTISAN);
        escrow.approve(id);
        vm.prank(ARTISAN);
        escrow.refund(id);
        assert(escrow.credits(address(this)) == 1 ether);
    }

    function testDisputeFreeze() public {
        submitJob();
        vm.expectRevert(FixureEscrow.InvalidState.selector);
        vm.prank(RESOLVER);
        escrow.resolve(id, 0);
        vm.prank(ARTISAN);
        escrow.dispute(id);
        vm.expectRevert(FixureEscrow.InvalidState.selector);
        escrow.approve(id);
        vm.expectRevert(FixureEscrow.Unauthorized.selector);
        escrow.resolve(id, 0);
        vm.expectRevert(FixureEscrow.InvalidTerms.selector);
        vm.prank(RESOLVER);
        escrow.resolve(id, 1 ether + 1);
    }

    function testFuzzSplit(uint256 seed) public {
        startJob();
        escrow.dispute(id);
        uint256 award = seed % (1 ether + 1);
        vm.prank(RESOLVER);
        escrow.resolve(id, award);
        assert(escrow.credits(ARTISAN) == award);
        assert(escrow.credits(address(this)) == 1 ether - award);
        vm.expectRevert(FixureEscrow.InvalidState.selector);
        vm.prank(RESOLVER);
        escrow.resolve(id, award);
    }

    function testInvalidTerms() public {
        vm.expectRevert(FixureEscrow.InvalidTerms.selector);
        escrow.fund(REF, ARTISAN, deadline);
        vm.expectRevert(FixureEscrow.InvalidTerms.selector);
        escrow.fund{value: 1}(REF, RESOLVER, deadline);
        vm.expectRevert(FixureEscrow.InvalidTerms.selector);
        escrow.fund{value: 1}(REF, ARTISAN, block.timestamp);
    }
}
