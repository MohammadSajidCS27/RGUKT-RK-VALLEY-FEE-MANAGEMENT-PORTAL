import { useState, useEffect } from 'react';
import API from '../api/axios';
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXMark,
} from 'react-icons/hi2';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({
    name: '', email: '', password: '', student_id: '', branch: '', year: 1,
  });

  const [filter, setFilter] = useState({ search: '', branch: '' });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await API.get('/students');
      setStudents(res.data.students);
    } catch (error) {
      console.error('Failed to fetch students:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.user?.name?.toLowerCase().includes(filter.search.toLowerCase()) ||
      s.user?.email?.toLowerCase().includes(filter.search.toLowerCase());
    const matchesBranch = !filter.branch || s.branch === filter.branch;
    return matchesSearch && matchesBranch;
  });

  const handleOpenCreate = () => {
    setEditStudent(null);
    setForm({ name: '', email: '', password: '', student_id: '', course: '', branch: '', year: 1 });
    setShowModal(true);
  };

  const handleOpenEdit = (student) => {
    setEditStudent(student);
    setForm({
      name: student.user?.name || '',
      email: student.user?.email || '',
      password: '',
      student_id: student.student_id || '',
      course: student.course || '',
      branch: student.branch || '',
      year: student.year,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editStudent) {
        await API.put(`/students/${editStudent.id}`, {
          name: form.name,
          email: form.email,
          student_id: form.student_id,
          course: form.course,
          branch: form.branch,
          year: parseInt(form.year),
        });
        showToast('Student updated successfully!', 'success');
      } else {
        await API.post('/students', {
          name: form.name,
          email: form.email,
          password: form.password,
          student_id: form.student_id,
          course: form.course,
          branch: form.branch,
          year: parseInt(form.year),
        });
        showToast('Student created successfully!', 'success');
      }
      setShowModal(false);
      fetchStudents();
    } catch (error) {
      showToast(error.response?.data?.message || 'Operation failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) return;
    try {
      await API.delete(`/students/${id}`);
      showToast('Student deleted successfully.', 'success');
      fetchStudents();
    } catch (error) {
      showToast('Failed to delete student.', 'error');
    }
  };

  const formatCurrency = (amount) => {
    return '₹' + parseFloat(amount || 0).toLocaleString('en-IN');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading students...</p>
      </div>
    );
  }

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1>Manage Students</h1>
          <p>{students.length} students enrolled</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreate}>
          <HiOutlinePlus />
          Add Student
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search by name or email..."
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            style={{ marginBottom: 0 }}
          />
        </div>
        <div style={{ width: '200px' }}>
          <select
            className="form-input"
            value={filter.course}
            onChange={(e) => setFilter({ ...filter, course: e.target.value })}
            style={{ marginBottom: 0 }}
          >
            <option value="">All Courses</option>
            {[...new Set(students.map(s => s.course))].map(course => (
              <option key={course} value={course}>{course}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Student ID</th>
              <th>Branch</th>
              <th>Year</th>
              <th>Total Fee</th>
              <th>Paid</th>
              <th>Due</th>
              <th>Scholarship</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No students found matching your filters.
                </td>
              </tr>
            ) : (
              filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.user?.name}</td>
                  <td>{s.user?.email}</td>
                  <td>{s.student_id}</td>
                  <td>{s.branch}</td>
                  <td>Year {s.year}</td>
                  <td>{formatCurrency(s.fee?.total_fee)}</td>
                  <td style={{ color: 'var(--accent-emerald)' }}>{formatCurrency(s.fee?.paid_amount)}</td>
                  <td style={{ color: 'var(--accent-amber)' }}>{formatCurrency(s.fee?.due_amount)}</td>
                  <td style={{ color: 'var(--accent-cyan)' }}>{formatCurrency(s.scholarship?.scholarship_amount)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEdit(s)} title="Edit">
                        <HiOutlinePencilSquare />
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)} title="Delete">
                        <HiOutlineTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0 }}>{editStudent ? 'Edit Student' : 'Add New Student'}</h2>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                <HiOutlineXMark />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="john@university.com"
                  required
                />
              </div>
              {!editStudent && (
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min. 6 characters"
                    required
                    minLength={6}
                  />
                </div>
              )}
              <div className="form-group">
                <label>Student ID No</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.student_id}
                  onChange={(e) => setForm({ ...form, student_id: e.target.value })}
                  placeholder="e.g., 21CS001"
                  required={!editStudent}
                  disabled={!!editStudent}
                />
              </div>
              <div className="form-group">
                <label>Branch</label>
                <select
                  className="form-input"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  required
                >
                  <option value="">Select branch</option>
                  <option value="PUC1">PUC1</option>
                  <option value="PUC2">PUC2 </option>
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="ME">ME</option>
                  <option value="CE">CE</option>
                  <option value="EEE">EEE</option>
                  <option value="MME">MME</option>
                  <option value="CHE">CHE</option>
                </select>
              </div>
              <div className="form-group">
                <label>Year</label>
                <select
                  className="form-input"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  required
                >
                  {[1, 2, 3, 4, 5, 6].map((y) => (
                    <option key={y} value={y}>Year {y}</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editStudent ? 'Save Changes' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageStudents;
