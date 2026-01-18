/**
 * Contract configuration for TodoList
 * Update the address after deploying to Sepolia
 */

// Contract ABI - matches the TodoList.sol functions and events
export const todoListAbi = [
    // Events
    {
        type: "event",
        name: "TaskAdded",
        inputs: [
            { name: "user", type: "address", indexed: true },
            { name: "index", type: "uint256", indexed: false },
            { name: "description", type: "string", indexed: false },
            { name: "deadline", type: "uint256", indexed: false },
        ],
    },
    {
        type: "event",
        name: "TaskToggled",
        inputs: [
            { name: "user", type: "address", indexed: true },
            { name: "index", type: "uint256", indexed: false },
            { name: "completed", type: "bool", indexed: false },
        ],
    },
    {
        type: "event",
        name: "TaskDeleted",
        inputs: [
            { name: "user", type: "address", indexed: true },
            { name: "index", type: "uint256", indexed: false },
        ],
    },

    // Functions
    {
        type: "function",
        name: "addTask",
        stateMutability: "nonpayable",
        inputs: [
            { name: "_description", type: "string" },
            { name: "_deadline", type: "uint256" },
        ],
        outputs: [],
    },
    {
        type: "function",
        name: "toggleTask",
        stateMutability: "nonpayable",
        inputs: [{ name: "_index", type: "uint256" }],
        outputs: [],
    },
    {
        type: "function",
        name: "deleteTask",
        stateMutability: "nonpayable",
        inputs: [{ name: "_index", type: "uint256" }],
        outputs: [],
    },
    {
        type: "function",
        name: "getMyTasks",
        stateMutability: "view",
        inputs: [],
        outputs: [
            {
                name: "",
                type: "tuple[]",
                components: [
                    { name: "description", type: "string" },
                    { name: "completed", type: "bool" },
                    { name: "createdAt", type: "uint256" },
                    { name: "deadline", type: "uint256" },
                ],
            },
        ],
    },
    {
        type: "function",
        name: "getTaskCount",
        stateMutability: "view",
        inputs: [],
        outputs: [{ name: "", type: "uint256" }],
    },
] as const;

// Contract address - update this after deployment
export const contractAddress = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ||
    "0x224389dA06Fc0F92B592Fc8C880b77a7B079aaAb") as `0x${string}`;

// TypeScript type for a Task
export interface Task {
    description: string;
    completed: boolean;
    createdAt: bigint;
    deadline: bigint;
}
