import { useState, useEffect } from 'react';
import API from '../api/axios';
import { HiOutlineXMark, HiOutlineIdentification, HiOutlineAcademicCap, HiOutlinePlus, HiMagnifyingGlass } from 'react-icons/hi2';

const ManagePayments = () => {
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [selectedYear, setSelectedYear] = useState('');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, paymentsRes] = await Promise.all([
        API.get('/payments/students'),
        API.get('/payments'),
      ]);
      setStudents(studentsRes.data.students);
      setPayments(paymentsRes.data.payments);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleOpenStudentSelect = async () => {
    if (students.length === 0) {
      try {
        await fetchData();
      } catch (error) {
        console.error('Failed to refresh student data:', error);
      }
    }
    setShowStudentModal(true);
  };

  const handleSelectStudent = async (student) => {
    setSelectedStudent(student);
    setStudentSearch('');
    
    try {
      const res = await API.get(`/payments/students/${student.id}`);
      setStudentDetails(res.data);
      setSelectedYear(String(res.data.student.year));
    } catch (error) {
      console.error('Failed to fetch student details:', error);
      setStudentDetails({ student, fees: [] });
    }
    
    setShowStudentModal(false);
    setShowPaymentModal(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !selectedYear || !amount) return;

    try {
      setSaving(true);
      const res = await API.post(`/payments/${selectedStudent.id}`, {
        year: parseInt(selectedYear),
        amount_paid: parseFloat(amount),
      });
      
      showToast(`Payment recorded! Bill: ${res.data.payment?.bill_number || 'Generated'}`, 'success');
      setShowPaymentModal(false);
      setSelectedStudent(null);
      setStudentDetails(null);
      setAmount('');
      setSelectedYear('');
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to record payment.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amt) => {
    return '₹' + parseFloat(amt || 0).toLocaleString('en-IN');
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredStudents = students.filter(s => 
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.student_id?.toLowerCase().includes(search.toLowerCase()) ||
    s.branch?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredStudentList = students.filter(s => 
    s.name?.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.student_id?.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.branch?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading payment data...</p>
      </div>
    );
  }

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1>Manage Payments</h1>
          <p>{students.length} students • {payments.length} payments</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenStudentSelect}>
          <HiOutlinePlus />
          Record Payment
        </button>
      </div>

      {/* Student Fee Status */}
      <div className="data-table-container" style={{ marginBottom: '24px' }}>
        <div className="data-table-header">
          <h2>Student Fee Status</h2>
          <input
            type="text"
            className="form-input"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ marginBottom: 0, padding: '8px 12px', width: '250px' }}
          />
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Student ID</th>
              <th>Branch</th>
              <th>Year</th>
              <th>Current Due</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</td>
                <td>{s.student_id || 'N/A'}</td>
                <td>{s.branch}</td>
                <td>Year {s.year}</td>
                <td style={{ color: parseFloat(s.current_due) > 0 ? 'var(--accent-amber)' : 'var(--accent-emerald)', fontWeight: 600 }}>
                  {formatCurrency(s.current_due)}
                </td>
                <td>
                  <button className="btn btn-success btn-sm" onClick={() => handleSelectStudent(s)}>
                    Pay
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payment History */}
      <div className="data-table-container">
        <div className="data-table-header">
          <h2>Payment History</h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Student</th>
              <th>Year</th>
              <th>Amount</th>
              <th>Bill No.</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No payments recorded yet.
                </td>
              </tr>
            ) : (
              payments.map((p, i) => (
                <tr key={p.id}>
                  <td>{i + 1}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.student?.user?.name || 'N/A'}</td>
                  <td>Year {p.year || '-'}</td>
                  <td style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>{formatCurrency(p.amount_paid)}</td>
                  <td style={{ color: 'var(--primary)' }}>{p.bill_number || 'PENDING'}</td>
                  <td>{formatDate(p.payment_date)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Student Selection Modal */}
      {showStudentModal && (
        <div className="modal-overlay" onClick={() => setShowStudentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0 }}>Select Student</h2>
              <button onClick={() => setShowStudentModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}>
                <HiOutlineXMark />
              </button>
            </div>

            <div className="form-group">
              <div style={{ position: 'relative' }}>
                <HiMagnifyingGlass style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search by name, ID..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {filteredStudentList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No students found.
                </div>
              ) : filteredStudentList.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleSelectStudent(s)}
                  style={{
                    padding: '12px 16px',
                    border: '1px solid var(--glass-border)',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{s.student_id} • {s.branch}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600, color: parseFloat(s.current_due) > 0 ? 'var(--accent-amber)' : 'var(--accent-emerald)' }}>
                      {formatCurrency(s.current_due)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Due</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {showPaymentModal && selectedStudent && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0 }}>Record Payment</h2>
              <button onClick={() => setShowPaymentModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}>
                <HiOutlineXMark />
              </button>
            </div>

            <div style={{ 
              background: 'var(--bg-elevated)', 
              borderRadius: 'var(--radius-md)', 
              padding: '16px',
              marginBottom: '20px',
              border: '1px solid var(--glass-border)',
            }}>
              <h3 style={{ fontSize: '0.875rem', color: 'var(--primary)', marginBottom: '12px' }}>Student Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <HiOutlineIdentification style={{ color: 'var(--text-muted)' }} />
                  <div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Student ID</div>
                    <div style={{ fontWeight: 600 }}>{studentDetails?.student?.student_id || 'N/A'}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <HiOutlineAcademicCap style={{ color: 'var(--text-muted)' }} />
                  <div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Branch</div>
                    <div style={{ fontWeight: 600 }}>{studentDetails?.student?.branch}</div>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleRecordPayment}>
              <div className="form-group">
                <label>Select Year</label>
                <select
                  className="form-input"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  required
                >
                  <option value="">Choose year</option>
                  {studentDetails?.fees?.map(f => (
                    <option key={f.year} value={f.year}>
                      Year {f.year} — Due: {formatCurrency(f.due_amount)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedYear && studentDetails?.fees && (
                <div style={{ 
                  background: 'var(--bg-elevated)', 
                  borderRadius: 'var(--radius-sm)', 
                  padding: '12px 16px',
                  marginBottom: '16px',
                  border: '1px solid var(--glass-border)',
                }}>
                  {(() => {
                    const fee = studentDetails.fees.find(f => f.year === parseInt(selectedYear));
                    if (!fee) return null;
                    return (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                        <div><span style={{ color: 'var(--text-muted)' }}>Due:</span> <strong style={{ color: 'var(--accent-amber)' }}>{formatCurrency(fee.due_amount)}</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Paid:</span> <strong style={{ color: 'var(--accent-emerald)' }}>{formatCurrency(fee.paid_amount)}</strong></div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="form-group">
                <label>Payment Amount (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="100"
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-success" disabled={saving || !selectedYear || !amount}>
                  {saving ? 'Processing...' : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePayments;