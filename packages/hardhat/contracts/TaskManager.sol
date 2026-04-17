// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TaskManager {
    struct Task {
        uint256 id;
        string content;
        bool completed;
        address owner;
        uint256 createdAt;
        bool deleted;
    }

    uint256 private nextTaskId;

    mapping(uint256 => Task) public tasks;
    mapping(address => uint256[]) private userTaskIds;

    event TaskAdded(uint256 indexed id, address indexed owner, string content);
    event TaskCompleted(uint256 indexed id, address indexed owner, bool completed);
    event TaskDeleted(uint256 indexed id, address indexed owner);

    function addTask(string memory _content) external {
        require(bytes(_content).length > 0, "Task content cannot be empty");

        uint256 taskId = nextTaskId;

        tasks[taskId] = Task({
            id: taskId,
            content: _content,
            completed: false,
            owner: msg.sender,
            createdAt: block.timestamp,
            deleted: false
        });

        userTaskIds[msg.sender].push(taskId);
        nextTaskId++;

        emit TaskAdded(taskId, msg.sender, _content);
    }

    function toggleTaskCompleted(uint256 _taskId) external {
        Task storage task = tasks[_taskId];
        require(task.owner == msg.sender, "Not your task");
        require(!task.deleted, "Task deleted");

        task.completed = !task.completed;

        emit TaskCompleted(_taskId, msg.sender, task.completed);
    }

    function deleteTask(uint256 _taskId) external {
        Task storage task = tasks[_taskId];
        require(task.owner == msg.sender, "Not your task");
        require(!task.deleted, "Task already deleted");

        task.deleted = true;

        emit TaskDeleted(_taskId, msg.sender);
    }

    function getMyTaskIds() external view returns (uint256[] memory) {
        return userTaskIds[msg.sender];
    }

    function getTask(uint256 _taskId) external view returns (Task memory) {
        return tasks[_taskId];
    }
}