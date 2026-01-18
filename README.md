# On-Chain Todo List

A decentralized todo list application built on the blockchain using Solidity smart contracts and a Next.js frontend. This project demonstrates the integration of Web3 technologies with modern web development practices.

## Features

- Create, read, update, and delete tasks on-chain
- Connect wallet using WalletConnect
- Real-time task synchronization with the blockchain
- Responsive user interface built with Next.js and Tailwind CSS
- Type-safe smart contract interactions using TypeChain

## Tech Stack

### Blockchain

- Solidity - Smart contract development language
- Hardhat - Ethereum development framework
- TypeChain - TypeScript bindings for smart contracts

### Frontend

- Next.js - React framework for production
- TypeScript - Type-safe JavaScript
- Tailwind CSS - Utility-first CSS framework
- Wagmi - React hooks for Ethereum

### Tools

- pnpm - Package manager
- ESLint - Code linting
- PostCSS - CSS transformation

## Project Structure

```
on-chain-todo-list/
├── contracts/          # Solidity smart contracts
├── scripts/           # Deployment scripts
├── test/              # Smart contract tests
├── frontend/          # Next.js frontend application
├── artifacts/         # Compiled smart contract artifacts
├── typechain-types/   # Generated TypeChain bindings
└── hardhat.config.ts  # Hardhat configuration
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- pnpm (or npm/yarn)
- A Web3 wallet (MetaMask, WalletConnect, etc.)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd on-chain-todo-list
```

2. Install root dependencies:

```bash
pnpm install
```

3. Install frontend dependencies:

```bash
cd frontend
pnpm install
cd ..
```

### Environment Setup

Create a `.env.local` file in the root directory:

```
HARDHAT_NETWORK=<network-name>
```

Create a `.env.local` file in the frontend directory:

```
NEXT_PUBLIC_CONTRACT_ADDRESS=<deployed-contract-address>
NEXT_PUBLIC_WAGMI_CONFIG=<wagmi-config>
```

### Compiling Smart Contracts

```bash
pnpm run compile
```

### Deploying Smart Contracts

```bash
pnpm run deploy
```

This will deploy the TodoList contract and update the contract address in `frontend/src/lib/deployed_address.json`.

### Running Tests

```bash
pnpm run test
```

### Running the Frontend

```bash
cd frontend
pnpm run dev
```

The application will be available at `http://localhost:3000`.

## Smart Contract

### TodoList.sol

The main smart contract that manages todo items on the blockchain.

Key functions:

- `addTask(string memory description)` - Create a new task
- `getTasks()` - Retrieve all tasks
- `updateTask(uint256 taskId, string memory description)` - Update a task
- `deleteTask(uint256 taskId)` - Delete a task
- `toggleTask(uint256 taskId)` - Mark task as complete/incomplete

## Frontend Components

- **TaskForm** - Form component for creating new tasks
- **TaskList** - Component for displaying all tasks
- **TaskItem** - Individual task display and interaction
- **WalletConnectButton** - Wallet connection interface
- **StatsCards** - Display task statistics
- **Toast** - Notification system
- **Spinner** - Loading indicator

## Usage

1. Connect your wallet using the WalletConnect button
2. Enter a task description in the form
3. Click "Add Task" to create a new task on-chain
4. View your tasks in the task list
5. Mark tasks as complete, update, or delete as needed

All transactions are recorded on the blockchain and persist across sessions.

## Testing

Run the test suite to verify smart contract functionality:

```bash
pnpm run test
```

Tests are located in the `test/` directory and cover core contract operations.

## Build for Production

### Smart Contracts

```bash
pnpm run build
```

### Frontend

```bash
cd frontend
pnpm run build
pnpm run start
```

## Contributing

Contributions are welcome. Please follow these steps:

1. Create a feature branch
2. Make your changes
3. Write or update tests as needed
4. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues, questions, or suggestions, please open an issue in the repository.

## Disclaimer

This is a demonstration project. Use it at your own risk. Always test thoroughly before deploying to mainnet.
