// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title BlockLucky Lottery
 * @notice Loterie simple avec états, timer et gestion sécurisée
 */
contract BlockLucky {
    // Propriétaire (organisateur)
    address public owner;

    // Liste des participants
    address[] public players;

    // Prix du ticket (fixe)
    uint256 public ticketPrice;

    // Timer
    uint256 public lotteryStartTime;
    uint256 public lotteryDuration; // en secondes

    // États possibles de la loterie
    enum LotteryState { CLOSED, OPEN, CALCULATING_WINNER }
    LotteryState public state;

    // Événements
    event LotteryStarted(uint256 startTime, uint256 duration);
    event TicketBought(address indexed player);
    event WinnerSelected(address indexed winner, uint256 amount);
    event LotteryClosed();

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier inState(LotteryState _state) {
        require(state == _state, "Invalid state");
        _;
    }

    // Constructeur
    constructor(uint256 _ticketPrice, uint256 _durationSeconds) payable {
        owner = msg.sender;
        ticketPrice = _ticketPrice;
        lotteryDuration = _durationSeconds;
        state = LotteryState.CLOSED;
    }

    // Démarrer une nouvelle loterie
    function startLottery() external onlyOwner inState(LotteryState.CLOSED) {
        delete players; // reset sécurité
        state = LotteryState.OPEN;
        lotteryStartTime = block.timestamp;
        emit LotteryStarted(lotteryStartTime, lotteryDuration);
    }

    // Acheter un ticket
    function buyTicket() external payable inState(LotteryState.OPEN) {
        require(msg.value == ticketPrice, "Incorrect ticket price");
        require(block.timestamp <= lotteryStartTime + lotteryDuration, "Lottery expired");

        players.push(msg.sender);
        emit TicketBought(msg.sender);
    }

    // Tirage du gagnant (manuel par l'owner)
    function pickWinner() external onlyOwner inState(LotteryState.OPEN) {
        require(block.timestamp >= lotteryStartTime + lotteryDuration, "Lottery not finished");
        require(players.length > 0, "No players");

        state = LotteryState.CALCULATING_WINNER;

        uint256 randomIndex = uint256(
            keccak256(abi.encodePacked(block.timestamp, block.prevrandao, players))
        ) % players.length;

        address winner = players[randomIndex];
        uint256 prize = address(this).balance;

        (bool success, ) = payable(winner).call{value: prize}("");
        require(success, "Transfer failed");

        emit WinnerSelected(winner, prize);

        state = LotteryState.CLOSED;
        emit LotteryClosed();
    }

    // Lecture des participants
    function getPlayers() external view returns (address[] memory) {
        return players;
    }

    // Lecture du solde du contrat
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    // Retrait d'urgence par l'owner
    function emergencyWithdraw() external onlyOwner {
        (bool success, ) = payable(owner).call{value: address(this).balance}("");
        require(success, "Withdraw failed");
        state = LotteryState.CLOSED;
    }
}
