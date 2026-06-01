import { Task } from "./task.model.js";

export const createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    if (!title) {
      return res
        .status(400)
        .json({ success: false, message: "Title required" });
    }

    const task = new Task({
      title,
      description,
      status: status || "todo",
      owner: req.user.id,
    });

    await task.save();
    await task.populate("owner", "name email");

    res.status(201).json({
      success: true,
      message: "Task created",
      data: { task },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTasks = async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { owner: req.user.id };
    const tasks = await Task.find(query)
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: "Tasks retrieved",
      data: { tasks },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: "Task not found" });
    }

    if (task.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    Object.assign(task, req.body);
    await task.save();
    await task.populate("owner", "name email");

    res.json({
      success: true,
      message: "Task updated",
      data: { task },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: "Task not found" });
    }

    if (task.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Task deleted",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
