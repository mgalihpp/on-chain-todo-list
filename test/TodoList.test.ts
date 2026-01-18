import { expect } from "chai";
import { ethers } from "hardhat";
import { TodoList } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

/**
 * Test suite for TodoList smart contract
 * Tests cover: add, toggle, delete, get tasks, and access control
 */
describe("TodoList", function () {
    let todoList: TodoList;
    let owner: HardhatEthersSigner;
    let otherUser: HardhatEthersSigner;

    // Helper: Get deadline timestamp (30 days from now)
    const getDeadline = () => Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60;

    // Deploy a fresh contract before each test
    beforeEach(async function () {
        [owner, otherUser] = await ethers.getSigners();

        const TodoListFactory = await ethers.getContractFactory("TodoList");
        todoList = await TodoListFactory.deploy();
        await todoList.waitForDeployment();
    });

    // ============ Test: Add Task ============
    describe("addTask", function () {
        it("should add a new task successfully", async function () {
            const description = "Buy groceries";
            const deadline = getDeadline();

            // Add a task and check for event emission
            await expect(todoList.addTask(description, deadline))
                .to.emit(todoList, "TaskAdded")
                .withArgs(owner.address, 0, description, deadline);

            // Verify task was added
            const tasks = await todoList.getMyTasks();
            expect(tasks.length).to.equal(1);
            expect(tasks[0].description).to.equal(description);
            expect(tasks[0].completed).to.equal(false);
            expect(tasks[0].deadline).to.equal(deadline);
        });

        it("should reject empty description", async function () {
            await expect(todoList.addTask("", 0)).to.be.revertedWith(
                "Description cannot be empty"
            );
        });

        it("should allow multiple tasks", async function () {
            await todoList.addTask("Task 1", 0);
            await todoList.addTask("Task 2", getDeadline());
            await todoList.addTask("Task 3", 0);

            const tasks = await todoList.getMyTasks();
            expect(tasks.length).to.equal(3);
        });

        it("should allow task with no deadline (0)", async function () {
            await todoList.addTask("No deadline task", 0);

            const tasks = await todoList.getMyTasks();
            expect(tasks[0].deadline).to.equal(0);
        });
    });

    // ============ Test: Toggle Task ============
    describe("toggleTask", function () {
        beforeEach(async function () {
            await todoList.addTask("Test task", getDeadline());
        });

        it("should toggle task completion status", async function () {
            // Initially not completed
            let tasks = await todoList.getMyTasks();
            expect(tasks[0].completed).to.equal(false);

            // Toggle to completed
            await expect(todoList.toggleTask(0))
                .to.emit(todoList, "TaskToggled")
                .withArgs(owner.address, 0, true);

            tasks = await todoList.getMyTasks();
            expect(tasks[0].completed).to.equal(true);

            // Toggle back to not completed
            await todoList.toggleTask(0);
            tasks = await todoList.getMyTasks();
            expect(tasks[0].completed).to.equal(false);
        });

        it("should revert for non-existent task index", async function () {
            await expect(todoList.toggleTask(999)).to.be.revertedWith(
                "Task does not exist"
            );
        });
    });

    // ============ Test: Delete Task ============
    describe("deleteTask", function () {
        beforeEach(async function () {
            await todoList.addTask("Task 1", 0);
            await todoList.addTask("Task 2", getDeadline());
            await todoList.addTask("Task 3", 0);
        });

        it("should delete a task successfully", async function () {
            await expect(todoList.deleteTask(1))
                .to.emit(todoList, "TaskDeleted")
                .withArgs(owner.address, 1);

            const tasks = await todoList.getMyTasks();
            expect(tasks.length).to.equal(2);
        });

        it("should swap with last element when deleting middle task", async function () {
            // Delete middle task (index 1)
            await todoList.deleteTask(1);

            const tasks = await todoList.getMyTasks();
            // Task 3 should now be at index 1 (swapped)
            expect(tasks[0].description).to.equal("Task 1");
            expect(tasks[1].description).to.equal("Task 3");
        });

        it("should revert for non-existent task index", async function () {
            await expect(todoList.deleteTask(999)).to.be.revertedWith(
                "Task does not exist"
            );
        });
    });

    // ============ Test: Get Tasks ============
    describe("getMyTasks", function () {
        it("should return empty array for new user", async function () {
            const tasks = await todoList.getMyTasks();
            expect(tasks.length).to.equal(0);
        });

        it("should return all tasks for user", async function () {
            await todoList.addTask("Task A", 0);
            await todoList.addTask("Task B", getDeadline());

            const tasks = await todoList.getMyTasks();
            expect(tasks.length).to.equal(2);
            expect(tasks[0].description).to.equal("Task A");
            expect(tasks[1].description).to.equal("Task B");
        });

        it("should include createdAt and deadline timestamps", async function () {
            const deadline = getDeadline();
            await todoList.addTask("Timestamped task", deadline);

            const tasks = await todoList.getMyTasks();
            expect(tasks[0].createdAt).to.be.gt(0);
            expect(tasks[0].deadline).to.equal(deadline);
        });
    });

    // ============ Test: Access Control ============
    describe("Access Control", function () {
        it("should keep tasks separate between users", async function () {
            // Owner adds tasks
            await todoList.connect(owner).addTask("Owner task 1", 0);
            await todoList.connect(owner).addTask("Owner task 2", getDeadline());

            // Other user adds tasks
            await todoList.connect(otherUser).addTask("Other user task", 0);

            // Verify owner's tasks
            const ownerTasks = await todoList.connect(owner).getMyTasks();
            expect(ownerTasks.length).to.equal(2);

            // Verify other user's tasks
            const otherTasks = await todoList.connect(otherUser).getMyTasks();
            expect(otherTasks.length).to.equal(1);
            expect(otherTasks[0].description).to.equal("Other user task");
        });

        it("should not allow user to toggle another user's task", async function () {
            // Owner adds a task
            await todoList.connect(owner).addTask("Owner's task", 0);

            // Other user tries to toggle owner's task (index 0)
            // Since otherUser has no tasks, index 0 doesn't exist for them
            await expect(
                todoList.connect(otherUser).toggleTask(0)
            ).to.be.revertedWith("Task does not exist");
        });

        it("should not allow user to delete another user's task", async function () {
            // Owner adds a task
            await todoList.connect(owner).addTask("Owner's task", 0);

            // Other user tries to delete owner's task
            await expect(
                todoList.connect(otherUser).deleteTask(0)
            ).to.be.revertedWith("Task does not exist");
        });
    });

    // ============ Test: Task Count ============
    describe("getTaskCount", function () {
        it("should return correct task count", async function () {
            expect(await todoList.getTaskCount()).to.equal(0);

            await todoList.addTask("Task 1", 0);
            expect(await todoList.getTaskCount()).to.equal(1);

            await todoList.addTask("Task 2", getDeadline());
            expect(await todoList.getTaskCount()).to.equal(2);

            await todoList.deleteTask(0);
            expect(await todoList.getTaskCount()).to.equal(1);
        });
    });
});
