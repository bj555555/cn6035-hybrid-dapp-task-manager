"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

type Task = {
  id: bigint;
  content: string;
  completed: boolean;
  owner: string;
  createdAt: bigint;
  deleted: boolean;
};

export default function Home() {
  const { address, isConnected } = useAccount();

  const [taskText, setTaskText] = useState("");
  const [taskIds, setTaskIds] = useState<bigint[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const { writeContractAsync } = useScaffoldWriteContract("TaskManager");

  const { data: myTaskIds, refetch: refetchTaskIds } = useScaffoldReadContract({
    contractName: "TaskManager",
    functionName: "getMyTaskIds",
    account: address,
  });

  useEffect(() => {
    if (myTaskIds) {
      setTaskIds(myTaskIds as bigint[]);
    } else {
      setTaskIds([]);
    }
  }, [myTaskIds, refreshKey]);

  const refreshTasks = () => {
    setTimeout(() => {
      refetchTaskIds();
      setRefreshKey(prev => prev + 1);
    }, 2000);
  };

  const handleAddTask = async () => {
    if (!taskText.trim()) return;

    try {
      await writeContractAsync({
        functionName: "addTask",
        args: [taskText],
      });

      setTaskText("");
      refreshTasks();
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleTask = async (taskId: bigint) => {
    try {
      await writeContractAsync({
        functionName: "toggleTaskCompleted",
        args: [taskId],
      });

      refreshTasks();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteTask = async (taskId: bigint) => {
    try {
      await writeContractAsync({
        functionName: "deleteTask",
        args: [taskId],
      });

      refreshTasks();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main className="min-h-screen bg-base-200">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-4xl font-bold text-center mb-2">Hybrid DApp Task Manager</h1>
        <p className="text-center opacity-70 mb-8">
          Connect wallet, add tasks, view your tasks, mark them completed, and delete them.
        </p>

        {!isConnected ? (
          <div className="bg-base-100 rounded-2xl shadow p-6 text-center">
            <p>Please connect your wallet from the top-right corner.</p>
          </div>
        ) : (
          <>
            <div className="bg-base-100 rounded-2xl shadow p-6 mb-6">
              <h2 className="text-2xl font-semibold mb-4">Add Task</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={taskText}
                  onChange={e => setTaskText(e.target.value)}
                  placeholder="Enter task content"
                  className="input input-bordered w-full"
                />
                <button onClick={handleAddTask} className="btn btn-primary">
                  Add
                </button>
              </div>
            </div>

            <div className="bg-base-100 rounded-2xl shadow p-6">
              <h2 className="text-2xl font-semibold mb-4">My Tasks</h2>

              {taskIds.length === 0 ? (
                <div className="text-center py-8 opacity-70">
                  <p className="text-lg font-medium">No tasks yet</p>
                  <p>Add your first task above.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {taskIds.map(taskId => (
                    <TaskCard
                      key={taskId.toString()}
                      taskId={taskId}
                      onToggle={handleToggleTask}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function TaskCard({
  taskId,
  onToggle,
  onDelete,
}: {
  taskId: bigint;
  onToggle: (taskId: bigint) => void;
  onDelete: (taskId: bigint) => void;
}) {
  const { data: taskData } = useScaffoldReadContract({
    contractName: "TaskManager",
    functionName: "getTask",
    args: [taskId],
  });

  if (!taskData) {
    return (
      <div className="border border-base-300 rounded-xl p-4">
        <p>Loading task...</p>
      </div>
    );
  }

  const task = taskData as Task;

  if (task.deleted) {
    return null;
  }

  return (
    <div className="border border-base-300 rounded-xl p-4 flex items-center justify-between">
      <div>
        <p className={`font-medium ${task.completed ? "line-through opacity-60" : ""}`}>{task.content}</p>
        <p className="text-sm opacity-70">Task ID: {task.id.toString()}</p>
        <p className="text-sm opacity-70">Status: {task.completed ? "Completed" : "Pending"}</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => onToggle(task.id)} className="btn btn-secondary btn-sm">
          {task.completed ? "Undo" : "Complete"}
        </button>

        <button onClick={() => onDelete(task.id)} className="btn btn-error btn-sm">
          Delete
        </button>
      </div>
    </div>
  );
}
