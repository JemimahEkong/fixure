// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

/// @notice Native currency escrow. Booking references are unique per customer.
/// @dev The arbitrator decides disputed allocations only. No owner or platform fee.
contract FixureEscrow {
    enum State {
        None,
        Funded,
        Started,
        Submitted,
        Disputed,
        Settled
    }

    struct Job {
        address customer;
        address artisan;
        uint256 amount;
        uint256 startBy;
        State state;
    }

    address public immutable arbitrator;
    mapping(bytes32 => Job) public jobs;
    mapping(address => uint256) public credits;

    error InvalidTerms();
    error Unauthorized();
    error InvalidState();
    error TransferFailed();

    event Funded(
        bytes32 indexed id, address indexed customer, address indexed artisan, uint256 amount, uint256 startBy
    );
    event Started(bytes32 indexed id);
    event Submitted(bytes32 indexed id);
    event Disputed(bytes32 indexed id, address indexed by);
    event Settled(bytes32 indexed id, uint256 customerAmount, uint256 artisanAmount);
    event Withdrawn(address indexed account, address indexed recipient, uint256 amount);

    constructor(address resolver) {
        if (resolver == address(0) || resolver == address(this)) revert InvalidTerms();
        arbitrator = resolver;
    }

    function jobId(address customer, bytes32 bookingRef) public pure returns (bytes32) {
        return keccak256(abi.encode(customer, bookingRef));
    }

    /// @notice Customer deposits the agreed amount in base units. Verify off-chain terms before starting.
    function fund(bytes32 bookingRef, address artisan, uint256 startBy) external payable returns (bytes32 id) {
        if (
            bookingRef == 0 || msg.value == 0 || startBy <= block.timestamp || artisan == address(0)
                || artisan == address(this) || artisan == msg.sender || artisan == arbitrator
                || msg.sender == arbitrator
        ) revert InvalidTerms();
        id = jobId(msg.sender, bookingRef);
        if (jobs[id].state != State.None) revert InvalidState();
        jobs[id] = Job(msg.sender, artisan, msg.value, startBy, State.Funded);
        emit Funded(id, msg.sender, artisan, msg.value, startBy);
    }

    /// @notice Customer can cancel before dispatch. Artisan can decline or concede an active job.
    /// Anyone may return an unstarted deposit after the dispatch deadline.
    function refund(bytes32 id) external {
        Job storage job = jobs[id];
        if (job.state == State.Funded) {
            if (msg.sender != job.customer && msg.sender != job.artisan && block.timestamp < job.startBy) {
                revert Unauthorized();
            }
        } else if (job.state == State.Started || job.state == State.Submitted) {
            if (msg.sender != job.artisan) revert Unauthorized();
        } else {
            revert InvalidState();
        }
        _settle(id, job, 0);
    }

    function start(bytes32 id) external {
        Job storage job = jobs[id];
        if (msg.sender != job.artisan) revert Unauthorized();
        if (job.state != State.Funded || block.timestamp >= job.startBy) revert InvalidState();
        job.state = State.Started;
        emit Started(id);
    }

    function submit(bytes32 id) external {
        Job storage job = jobs[id];
        if (msg.sender != job.artisan) revert Unauthorized();
        if (job.state != State.Started) revert InvalidState();
        job.state = State.Submitted;
        emit Submitted(id);
    }

    function approve(bytes32 id) external {
        Job storage job = jobs[id];
        if (msg.sender != job.customer) revert Unauthorized();
        if (job.state != State.Submitted) revert InvalidState();
        _settle(id, job, job.amount);
    }

    function dispute(bytes32 id) external {
        Job storage job = jobs[id];
        if (msg.sender != job.customer && msg.sender != job.artisan) revert Unauthorized();
        if (job.state != State.Started && job.state != State.Submitted) revert InvalidState();
        job.state = State.Disputed;
        emit Disputed(id, msg.sender);
    }

    /// @param artisanAmount Exact base units to award the artisan. Remainder goes to customer.
    function resolve(bytes32 id, uint256 artisanAmount) external {
        if (msg.sender != arbitrator) revert Unauthorized();
        Job storage job = jobs[id];
        if (job.state != State.Disputed) revert InvalidState();
        if (artisanAmount > job.amount) revert InvalidTerms();
        _settle(id, job, artisanAmount);
    }

    function _settle(bytes32 id, Job storage job, uint256 artisanAmount) private {
        job.state = State.Settled;
        uint256 customerAmount = job.amount - artisanAmount;
        credits[job.customer] += customerAmount;
        credits[job.artisan] += artisanAmount;
        emit Settled(id, customerAmount, artisanAmount);
    }

    /// @notice Withdraw all caller credits. A failed transfer leaves the credit intact.
    function withdraw(address payable recipient) external {
        uint256 amount = credits[msg.sender];
        if (amount == 0) revert InvalidState();
        if (recipient == address(0) || recipient == address(this)) revert InvalidTerms();
        credits[msg.sender] = 0;
        (bool sent,) = recipient.call{value: amount}("");
        if (!sent) revert TransferFailed();
        emit Withdrawn(msg.sender, recipient, amount);
    }
}
