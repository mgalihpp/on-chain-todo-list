// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title TodoList
 * @author On-Chain Todo List Portfolio Project
 * @notice A personal on-chain to-do list where each user manages their own tasks
 * @dev Each user (wallet address) has their own private list of tasks
 */
contract TodoList {
    // ============ Structs ============

    /**
     * @notice Represents a single task in the to-do list
     * @param description The text description of the task
     * @param completed Whether the task has been completed
     * @param createdAt Unix timestamp when the task was created
     * @param deadline Unix timestamp for the task deadline (0 = no deadline)
     */
    struct Task {
        string description;
        bool completed;
        uint256 createdAt;
        uint256 deadline;
    }

    // ============ State Variables ============

    /// @notice Mapping from user address to their array of tasks
    mapping(address => Task[]) private userTasks;

    // ============ Events ============

    /// @notice Emitted when a new task is added
    /// @param user The address of the user who added the task
    /// @param index The index of the new task in the user's task array
    /// @param description The description of the task
    /// @param deadline The deadline timestamp for the task
    event TaskAdded(address indexed user, uint256 index, string description, uint256 deadline);

    /// @notice Emitted when a task's completion status is toggled
    /// @param user The address of the user who toggled the task
    /// @param index The index of the toggled task
    /// @param completed The new completion status
    event TaskToggled(address indexed user, uint256 index, bool completed);

    /// @notice Emitted when a task is deleted
    /// @param user The address of the user who deleted the task
    /// @param index The index of the deleted task
    event TaskDeleted(address indexed user, uint256 index);

    // ============ Modifiers ============

    /**
     * @notice Ensures the caller owns the task at the given index
     * @dev Checks that the index is valid for the caller's task array
     * @param _index The index of the task to check
     */
    modifier onlyOwnerOfTask(uint256 _index) {
        require(_index < userTasks[msg.sender].length, "Task does not exist");
        _;
    }

    // ============ External Functions ============

    /**
     * @notice Add a new task to the caller's to-do list
     * @dev Creates a new Task struct and pushes it to the caller's array
     * @param _description The text description of the task (cannot be empty)
     * @param _deadline Unix timestamp for the deadline (0 = no deadline)
     */
    function addTask(string memory _description, uint256 _deadline) external {
        // Validate that description is not empty
        require(bytes(_description).length > 0, "Description cannot be empty");

        // Create and store the new task
        userTasks[msg.sender].push(
            Task({
                description: _description,
                completed: false,
                createdAt: block.timestamp,
                deadline: _deadline
            })
        );

        // Emit event with the new task's index
        uint256 newIndex = userTasks[msg.sender].length - 1;
        emit TaskAdded(msg.sender, newIndex, _description, _deadline);
    }

    /**
     * @notice Toggle the completion status of a task
     * @dev Flips the completed boolean from true to false or vice versa
     * @param _index The index of the task to toggle
     */
    function toggleTask(uint256 _index) external onlyOwnerOfTask(_index) {
        // Toggle the completed status
        userTasks[msg.sender][_index].completed = !userTasks[msg.sender][_index]
            .completed;

        // Emit event with new status
        emit TaskToggled(
            msg.sender,
            _index,
            userTasks[msg.sender][_index].completed
        );
    }

    /**
     * @notice Delete a task from the caller's to-do list
     * @dev Replaces the task at _index with the last task, then removes the last element
     *      This is gas-efficient but does NOT preserve order
     * @param _index The index of the task to delete
     */
    function deleteTask(uint256 _index) external onlyOwnerOfTask(_index) {
        uint256 lastIndex = userTasks[msg.sender].length - 1;

        // If not the last element, swap with last element
        if (_index != lastIndex) {
            userTasks[msg.sender][_index] = userTasks[msg.sender][lastIndex];
        }

        // Remove the last element
        userTasks[msg.sender].pop();

        // Emit event
        emit TaskDeleted(msg.sender, _index);
    }

    // ============ View Functions ============

    /**
     * @notice Get all tasks belonging to the caller
     * @dev Returns an empty array if the user has no tasks
     * @return An array of Task structs belonging to msg.sender
     */
    function getMyTasks() external view returns (Task[] memory) {
        return userTasks[msg.sender];
    }

    /**
     * @notice Get the total number of tasks for the caller
     * @dev Useful for frontend pagination or validation
     * @return The number of tasks in the caller's list
     */
    function getTaskCount() external view returns (uint256) {
        return userTasks[msg.sender].length;
    }
}
