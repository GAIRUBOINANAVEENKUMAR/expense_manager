import { useState, useCallback, useMemo } from 'react';

const CATEGORIES = [
  'Travel',
  'Meals & Entertainment',
  'Office Supplies',
  'Software & Subscriptions',
  'Communication',
  'Transportation',
  'Accommodation',
  'Training & Education',
  'Miscellaneous',
];

const STATUS_FLOW = ['Draft', 'Submitted', 'Approved', 'Rejected'];

const STATUS_CONFIG = {
  Draft: { color: '#8b8fa3', bg: 'rgba(139,143,163,0.12)', icon: '✎' },
  Submitted: { color: '#6c8cff', bg: 'rgba(108,140,255,0.12)', icon: '↗' },
  Approved: { color: '#3ecf8e', bg: 'rgba(62,207,142,0.12)', icon: '✓' },
  Rejected: { color: '#ff6b6b', bg: 'rgba(255,107,107,0.12)', icon: '✕' },
};

const CATEGORY_ICONS = {
  'Travel': '✈',
  'Meals & Entertainment': '🍽',
  'Office Supplies': '📦',
  'Software & Subscriptions': '💻',
  'Communication': '📱',
  'Transportation': '🚗',
  'Accommodation': '🏨',
  'Training & Education': '📚',
  'Miscellaneous': '📋',
};

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/* ---------- TOAST ---------- */
function Toast({ message, type, onClose }) {
  if (!message) return null;
  return (
    <div className={`toast toast--${type}`} onClick={onClose}>
      <span className="toast__icon">
        {type === 'success' ? '✓' : type === 'error' ? '!' : 'ℹ'}
      </span>
      <span>{message}</span>
    </div>
  );
}

/* ---------- STAT CARD ---------- */
function StatCard({ label, value, icon, accent }) {
  return (
    <div className="stat-card" style={{ '--accent': accent }}>
      <div className="stat-card__icon">{icon}</div>
      <div className="stat-card__info">
        <span className="stat-card__value">{value}</span>
        <span className="stat-card__label">{label}</span>
      </div>
    </div>
  );
}

/* ---------- EXPENSE FORM ---------- */
function ExpenseForm({ onSubmit, editingExpense, onCancelEdit }) {
  const [formData, setFormData] = useState(
    editingExpense || {
      date: new Date().toISOString().split('T')[0],
      category: '',
      amount: '',
      description: '',
      receipt: null,
      receiptName: '',
    }
  );
  const [errors, setErrors] = useState({});
  const [dragActive, setDragActive] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.date) newErrors.date = 'Date is required';
    if (!formData.category) newErrors.category = 'Please select a category';
    if (!formData.amount || isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
      newErrors.amount = 'Enter a valid positive amount';
    }
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleFileChange = (file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData((prev) => ({
          ...prev,
          receipt: e.target.result,
          receiptName: file.name,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...formData,
      amount: Number(formData.amount),
      status: editingExpense ? editingExpense.status : 'Draft',
      id: editingExpense ? editingExpense.id : generateId(),
      createdAt: editingExpense ? editingExpense.createdAt : new Date().toISOString(),
    });
    if (!editingExpense) {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        category: '',
        amount: '',
        description: '',
        receipt: null,
        receiptName: '',
      });
    }
  };

  return (
    <form className="expense-form" onSubmit={handleSubmit} id="expense-form">
      <div className="expense-form__header">
        <h2 className="expense-form__title">
          {editingExpense ? '✏️ Edit Expense' : '➕ New Expense'}
        </h2>
        {editingExpense && (
          <button type="button" className="btn btn--ghost" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            className={`form-input ${errors.date ? 'form-input--error' : ''}`}
            type="date"
            value={formData.date}
            onChange={(e) => handleChange('date', e.target.value)}
          />
          {errors.date && <span className="form-error">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="expense-category">Category</label>
          <select
            id="expense-category"
            className={`form-input form-select ${errors.category ? 'form-input--error' : ''}`}
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
          >
            <option value="">Select category...</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_ICONS[cat]} {cat}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="expense-amount">Amount (₹)</label>
          <input
            id="expense-amount"
            className={`form-input ${errors.amount ? 'form-input--error' : ''}`}
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={formData.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
          />
          {errors.amount && <span className="form-error">{errors.amount}</span>}
        </div>

        <div className="form-group form-group--full">
          <label className="form-label" htmlFor="expense-description">Description</label>
          <textarea
            id="expense-description"
            className={`form-input form-textarea ${errors.description ? 'form-input--error' : ''}`}
            placeholder="Describe the expense..."
            rows={3}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
          />
          {errors.description && <span className="form-error">{errors.description}</span>}
        </div>

        <div className="form-group form-group--full">
          <label className="form-label">Receipt / Bill (optional)</label>
          <div
            className={`file-drop ${dragActive ? 'file-drop--active' : ''} ${formData.receipt ? 'file-drop--has-file' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input
              id="file-input"
              type="file"
              accept="image/*,.pdf"
              style={{ display: 'none' }}
              onChange={(e) => handleFileChange(e.target.files[0])}
            />
            {formData.receipt ? (
              <div className="file-drop__preview">
                <span className="file-drop__file-icon">📎</span>
                <span className="file-drop__file-name">{formData.receiptName}</span>
                <button
                  type="button"
                  className="file-drop__remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFormData((prev) => ({ ...prev, receipt: null, receiptName: '' }));
                  }}
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="file-drop__placeholder">
                <span className="file-drop__icon">☁</span>
                <span>Drop file here or <strong>browse</strong></span>
                <span className="file-drop__hint">Supports images and PDF</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <button type="submit" className="btn btn--primary btn--full" id="submit-expense-btn">
        {editingExpense ? 'Update Expense' : 'Save as Draft'}
      </button>
    </form>
  );
}

/* ---------- STATUS BADGE ---------- */
function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status];
  return (
    <span className="status-badge" style={{ color: config.color, background: config.bg }}>
      <span className="status-badge__dot" style={{ background: config.color }} />
      {status}
    </span>
  );
}

/* ---------- STATUS SELECTOR ---------- */
function StatusSelector({ currentStatus, onStatusChange, expenseId }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="status-selector">
      <button
        className="status-selector__trigger"
        onClick={() => setOpen(!open)}
        id={`status-trigger-${expenseId}`}
      >
        ⋯
      </button>
      {open && (
        <>
          <div className="status-selector__backdrop" onClick={() => setOpen(false)} />
          <div className="status-selector__dropdown">
            <div className="status-selector__title">Update Status</div>
            {STATUS_FLOW.map((status) => (
              <button
                key={status}
                className={`status-selector__option ${status === currentStatus ? 'status-selector__option--active' : ''}`}
                onClick={() => {
                  onStatusChange(expenseId, status);
                  setOpen(false);
                }}
                id={`status-option-${expenseId}-${status}`}
              >
                <span
                  className="status-selector__dot"
                  style={{ background: STATUS_CONFIG[status].color }}
                />
                {status}
                {status === currentStatus && <span className="status-selector__check">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- EXPENSE ROW ---------- */
function ExpenseRow({ expense, onStatusChange, onEdit, onDelete, index }) {
  return (
    <tr
      className="expense-row"
      style={{ animationDelay: `${index * 0.04}s` }}
      id={`expense-row-${expense.id}`}
    >
      <td className="expense-row__date">
        <div className="expense-row__date-box">
          <span className="expense-row__day">
            {new Date(expense.date).getDate()}
          </span>
          <span className="expense-row__month">
            {new Date(expense.date).toLocaleString('en', { month: 'short' })}
          </span>
        </div>
      </td>
      <td>
        <div className="expense-row__category">
          <span className="expense-row__cat-icon">{CATEGORY_ICONS[expense.category] || '📋'}</span>
          <div>
            <span className="expense-row__cat-name">{expense.category}</span>
            <span className="expense-row__desc">{expense.description}</span>
          </div>
        </div>
      </td>
      <td className="expense-row__amount">{formatCurrency(expense.amount)}</td>
      <td>
        <StatusBadge status={expense.status} />
      </td>
      <td className="expense-row__receipt">
        {expense.receipt && (
          <span className="receipt-indicator" title={expense.receiptName}>📎</span>
        )}
      </td>
      <td className="expense-row__actions">
        <button
          className="action-btn action-btn--edit"
          onClick={() => onEdit(expense)}
          title="Edit"
          id={`edit-btn-${expense.id}`}
        >
          ✎
        </button>
        <button
          className="action-btn action-btn--delete"
          onClick={() => onDelete(expense.id)}
          title="Delete"
          id={`delete-btn-${expense.id}`}
        >
          🗑
        </button>
        <StatusSelector
          currentStatus={expense.status}
          onStatusChange={onStatusChange}
          expenseId={expense.id}
        />
      </td>
    </tr>
  );
}

/* ---------- FILTER BAR ---------- */
function FilterBar({ filter, onFilterChange, searchQuery, onSearchChange }) {
  return (
    <div className="filter-bar">
      <div className="filter-bar__search">
        <span className="filter-bar__search-icon">🔍</span>
        <input
          id="search-expenses"
          className="filter-bar__input"
          type="text"
          placeholder="Search expenses..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="filter-bar__pills">
        <button
          className={`filter-pill ${filter === 'All' ? 'filter-pill--active' : ''}`}
          onClick={() => onFilterChange('All')}
          id="filter-all"
        >
          All
        </button>
        {STATUS_FLOW.map((status) => (
          <button
            key={status}
            className={`filter-pill ${filter === status ? 'filter-pill--active' : ''}`}
            onClick={() => onFilterChange(status)}
            style={
              filter === status
                ? { background: STATUS_CONFIG[status].bg, color: STATUS_CONFIG[status].color, borderColor: STATUS_CONFIG[status].color }
                : {}
            }
            id={`filter-${status.toLowerCase()}`}
          >
            {status}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- EMPTY STATE ---------- */
function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">📭</div>
      <h3 className="empty-state__title">No expenses yet</h3>
      <p className="empty-state__text">Submit your first expense using the form above to get started.</p>
    </div>
  );
}

/* ---------- CONFIRM MODAL ---------- */
function ConfirmModal({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal__title">{title}</h3>
        <p className="modal__message">{message}</p>
        <div className="modal__actions">
          <button className="btn btn--ghost" onClick={onCancel} id="modal-cancel-btn">Cancel</button>
          <button className="btn btn--danger" onClick={onConfirm} id="modal-confirm-btn">Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- MAIN APP ---------- */
export default function App() {
  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem('expenseflow_data');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [editingExpense, setEditingExpense] = useState(null);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });
  const [activeView, setActiveView] = useState('list');

  const saveToStorage = useCallback((data) => {
    localStorage.setItem('expenseflow_data', JSON.stringify(data));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'success' }), 3000);
  }, []);

  const handleSubmitExpense = useCallback(
    (expense) => {
      setExpenses((prev) => {
        const existingIndex = prev.findIndex((e) => e.id === expense.id);
        let updated;
        if (existingIndex >= 0) {
          updated = [...prev];
          updated[existingIndex] = expense;
        } else {
          updated = [expense, ...prev];
        }
        saveToStorage(updated);
        return updated;
      });
      setEditingExpense(null);
      showToast(editingExpense ? 'Expense updated successfully!' : 'Expense saved as draft!');
      if (activeView === 'form') setActiveView('list');
    },
    [saveToStorage, showToast, editingExpense, activeView]
  );

  const handleStatusChange = useCallback(
    (id, newStatus) => {
      setExpenses((prev) => {
        const updated = prev.map((e) =>
          e.id === id ? { ...e, status: newStatus } : e
        );
        saveToStorage(updated);
        return updated;
      });
      showToast(`Status updated to ${newStatus}`);
    },
    [saveToStorage, showToast]
  );

  const handleDelete = useCallback(
    (id) => {
      setExpenses((prev) => {
        const updated = prev.filter((e) => e.id !== id);
        saveToStorage(updated);
        return updated;
      });
      setDeleteConfirm({ open: false, id: null });
      showToast('Expense deleted', 'error');
    },
    [saveToStorage, showToast]
  );

  const handleEdit = useCallback((expense) => {
    setEditingExpense({
      ...expense,
      amount: String(expense.amount),
    });
    setActiveView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchesFilter = filter === 'All' || e.status === filter;
      const matchesSearch =
        !searchQuery ||
        e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [expenses, filter, searchQuery]);

  const stats = useMemo(() => {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const approved = expenses.filter((e) => e.status === 'Approved').reduce((sum, e) => sum + e.amount, 0);
    const pending = expenses.filter((e) => e.status === 'Submitted').reduce((sum, e) => sum + e.amount, 0);
    const count = expenses.length;
    return { total, approved, pending, count };
  }, [expenses]);

  return (
    <div className="app">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      <ConfirmModal
        open={deleteConfirm.open}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
        onConfirm={() => handleDelete(deleteConfirm.id)}
        onCancel={() => setDeleteConfirm({ open: false, id: null })}
      />

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar__brand">
          <div className="sidebar__logo">
            <span>₹</span>
          </div>
          <h1 className="sidebar__title">ExpenseFlow</h1>
        </div>

        <nav className="sidebar__nav">
          <button
            className={`sidebar__link ${activeView === 'list' ? 'sidebar__link--active' : ''}`}
            onClick={() => { setActiveView('list'); setEditingExpense(null); }}
            id="nav-expenses"
          >
            <span className="sidebar__link-icon">📊</span>
            <span>Expenses</span>
          </button>
          <button
            className={`sidebar__link ${activeView === 'form' ? 'sidebar__link--active' : ''}`}
            onClick={() => setActiveView('form')}
            id="nav-new-expense"
          >
            <span className="sidebar__link-icon">➕</span>
            <span>New Expense</span>
          </button>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__avatar">U</div>
            <div>
              <div className="sidebar__user-name">User</div>
              <div className="sidebar__user-role">Employee</div>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">
        <header className="main__header">
          <div>
            <h2 className="main__title">
              {activeView === 'form' ? (editingExpense ? 'Edit Expense' : 'New Expense') : 'Dashboard'}
            </h2>
            <p className="main__subtitle">
              {activeView === 'form'
                ? 'Fill in the details below'
                : 'Manage your reimbursement claims'}
            </p>
          </div>
          {activeView === 'list' && (
            <button
              className="btn btn--primary"
              onClick={() => setActiveView('form')}
              id="header-new-expense-btn"
            >
              <span>+</span> New Expense
            </button>
          )}
        </header>

        {activeView === 'form' ? (
          <div className="form-container">
            <ExpenseForm
              onSubmit={handleSubmitExpense}
              editingExpense={editingExpense}
              onCancelEdit={() => {
                setEditingExpense(null);
                setActiveView('list');
              }}
            />
          </div>
        ) : (
          <>
            {/* STATS */}
            <div className="stats-grid">
              <StatCard label="Total Expenses" value={formatCurrency(stats.total)} icon="💰" accent="#6c8cff" />
              <StatCard label="Approved" value={formatCurrency(stats.approved)} icon="✅" accent="#3ecf8e" />
              <StatCard label="Pending Review" value={formatCurrency(stats.pending)} icon="⏳" accent="#fbbf24" />
              <StatCard label="Total Claims" value={stats.count} icon="📑" accent="#a78bfa" />
            </div>

            {/* FILTER + TABLE */}
            <div className="table-section">
              <FilterBar
                filter={filter}
                onFilterChange={setFilter}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />

              {filteredExpenses.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="table-wrapper">
                  <table className="expense-table" id="expense-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Category & Description</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Receipt</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredExpenses.map((expense, idx) => (
                        <ExpenseRow
                          key={expense.id}
                          expense={expense}
                          index={idx}
                          onStatusChange={handleStatusChange}
                          onEdit={handleEdit}
                          onDelete={(id) => setDeleteConfirm({ open: true, id })}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
