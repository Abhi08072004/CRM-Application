import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
  Plus, Trash2, MoreVertical, CheckCircle2, 
  Clock, AlertCircle, Send, FileEdit 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ticketApi } from '../api/api';
import '../styles/Notes.css';

const initialData = {
  tasks: {
    'task-1': { id: 'task-1', content: 'Follow up with client A', status: 'pending' },
    'task-2': { id: 'task-2', content: 'Draft proposal for Q3', status: 'draft' },
    'task-3': { id: 'task-3', content: 'Send email to HR', status: 'push' },
    'task-4': { id: 'task-4', content: 'Update customer records', status: 'done' },
  },
  columns: {
    'create': { id: 'create', title: 'Create', taskIds: ['task-1'] },
    'pending': { id: 'pending', title: 'Pending', taskIds: ['task-2'] },
    'draft': { id: 'draft', title: 'Draft', taskIds: [] },
    'push': { id: 'push', title: 'Push', taskIds: ['task-3'] },
    'done': { id: 'done', title: 'Done', taskIds: ['task-4'] },
  },
  columnOrder: ['create', 'pending', 'draft', 'push', 'done'],
};

const Task = ({ task, index, onDelete, isAdmin }) => (
  <Draggable draggableId={task.id} index={index}>
    {(provided, snapshot) => (
      <div
        className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
        {...provided.draggableProps}
        {...provided.dragHandleProps}
        ref={provided.innerRef}
      >
        <div className="task-header">
          <span className={`status-dot ${task.status}`}></span>
          {isAdmin && (
            <button className="delete-task" onClick={() => onDelete(task.id)}>
              <Trash2 size={14} />
            </button>
          )}
        </div>
        <p className="task-content">{task.content}</p>
        <div className="task-footer">
          <Clock size={12} />
          <span>Just now</span>
        </div>
      </div>
    )}
  </Draggable>
);

const Column = ({ column, tasks, onDelete, isAdmin }) => (
  <div className="column-container">
    <div className="column-header">
      <h3>{column.title}</h3>
      <span className="task-count">{tasks.length}</span>
    </div>
    <Droppable droppableId={column.id} isDropDisabled={column.id === 'done' && !isAdmin}>
      {(provided, snapshot) => (
        <div
          className={`task-list ${snapshot.isDraggingOver ? 'dragging-over' : ''} ${column.id === 'done' && !isAdmin ? 'drop-disabled' : ''}`}
          {...provided.droppableProps}
          ref={provided.innerRef}
        >
          {tasks.map((task, index) => (
            <Task 
              key={task.id} 
              task={task} 
              index={index} 
              onDelete={onDelete}
              isAdmin={isAdmin}
            />
          ))}
          {provided.placeholder}
          {column.id === 'done' && !isAdmin && (
            <div className="admin-only-hint">
              <AlertCircle size={12} />
              <span>Admin only</span>
            </div>
          )}
        </div>
      )}
    </Droppable>
  </div>
);

const Notes = () => {
  const [data, setData] = useState(initialData);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);
  const { user, isAdmin, isCustomer } = useAuth();

  useEffect(() => {
    const fetchTicketsAsTasks = async () => {
      try {
        const response = isCustomer 
          ? await ticketApi.getByCustomerId(user.id)
          : await ticketApi.getAll();
        
        const tickets = response.data;
        const ticketTasks = {};
        const pendingIds = [];
        const doneIds = [];

        tickets.forEach(ticket => {
          const taskId = `ticket-${ticket.id}`;
          ticketTasks[taskId] = {
            id: taskId,
            content: `[Ticket #${ticket.id}] ${ticket.title}`,
            status: ticket.status === 2 ? 'done' : 'pending'
          };
          if (ticket.status === 2) {
            doneIds.push(taskId);
          } else {
            pendingIds.push(taskId);
          }
        });

        setData(prev => ({
          ...prev,
          tasks: { ...prev.tasks, ...ticketTasks },
          columns: {
            ...prev.columns,
            'pending': { ...prev.columns['pending'], taskIds: [...prev.columns['pending'].taskIds, ...pendingIds] },
            'done': { ...prev.columns['done'], taskIds: [...prev.columns['done'].taskIds, ...doneIds] }
          }
        }));
      } catch (error) {
        console.error('Error fetching tickets for tasks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTicketsAsTasks();
  }, [user.id, isCustomer]);

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const start = data.columns[source.droppableId];
    const finish = data.columns[destination.droppableId];

    if (start === finish) {
      const newTaskIds = Array.from(start.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);

      const newColumn = { ...start, taskIds: newTaskIds };
      setData({
        ...data,
        columns: { ...data.columns, [newColumn.id]: newColumn },
      });
      return;
    }

    // Moving from one column to another
    const startTaskIds = Array.from(start.taskIds);
    startTaskIds.splice(source.index, 1);
    const newStart = { ...start, taskIds: startTaskIds };

    const finishTaskIds = Array.from(finish.taskIds);
    finishTaskIds.splice(destination.index, 0, draggableId);
    const newFinish = { ...finish, taskIds: finishTaskIds };

    // Update task status
    const updatedTask = { ...data.tasks[draggableId], status: finish.id };

    // If it's a ticket task, we should also update the ticket status in the backend
    if (draggableId.startsWith('ticket-')) {
      const ticketId = draggableId.split('-')[1];
      if (finish.id === 'done') {
        ticketApi.close(ticketId).catch(err => console.error('Failed to close ticket:', err));
      }
    }

    setData({
      ...data,
      tasks: { ...data.tasks, [draggableId]: updatedTask },
      columns: {
        ...data.columns,
        [newStart.id]: newStart,
        [newFinish.id]: newFinish,
      },
    });
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    const id = `task-${Date.now()}`;
    const task = { id, content: newTask, status: 'create' };
    const createColumn = data.columns['create'];
    const newTaskIds = [id, ...createColumn.taskIds];

    setData({
      ...data,
      tasks: { ...data.tasks, [id]: task },
      columns: {
        ...data.columns,
        'create': { ...createColumn, taskIds: newTaskIds }
      }
    });
    setNewTask('');
  };

  const deleteTask = (id) => {
    if (!isAdmin) return;
    const newTasks = { ...data.tasks };
    delete newTasks[id];

    const newColumns = { ...data.columns };
    Object.keys(newColumns).forEach(colId => {
      newColumns[colId].taskIds = newColumns[colId].taskIds.filter(taskId => taskId !== id);
    });

    setData({ ...data, tasks: newTasks, columns: newColumns });
  };

  if (loading) return (
    <div className="loading-state">
      <div className="loader"></div>
      <p>Loading tasks and tickets...</p>
    </div>
  );

  return (
    <div className="notes-page">
      <div className="notes-header">
        <div className="header-info">
          <h2>Tasks & Notes</h2>
          <p>Drag and drop tasks to update their status</p>
        </div>
        <form className="add-task-form" onSubmit={addTask}>
          <input 
            type="text" 
            placeholder="Add a new task..." 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
          />
          <button type="submit" className="add-btn">
            <Plus size={20} />
            <span>Add Task</span>
          </button>
        </form>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board-container">
          {data.columnOrder.map((columnId) => {
            const column = data.columns[columnId];
            const tasks = column.taskIds.map((taskId) => data.tasks[taskId]);
            return (
              <Column 
                key={column.id} 
                column={column} 
                tasks={tasks} 
                onDelete={deleteTask}
                isAdmin={isAdmin}
              />
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
};

export default Notes;
