import {useCallback, useEffect, useState} from 'react';
import {formatDateVN} from './date.js';
import DateField from './DateField.jsx';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({date: '', startTime: '', endTime: ''});
  const [rescheduleError, setRescheduleError] = useState('');
  const [rescheduling, setRescheduling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/bookings?owner=Nam');
      if (!response.ok) throw new Error('Không tải được lịch của tôi');
      const data = await response.json();
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async (scope = 'single') => {
    if (!confirmTarget) return;
    setCancelling(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${confirmTarget.id}/cancel`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({scope}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể hủy lịch');
      const cancelledIds = new Set(
        Array.isArray(result.cancelledIds) ? result.cancelledIds : [confirmTarget.id],
      );
      setBookings((prev) =>
        prev.map((item) => (cancelledIds.has(item.id) ? {...item, status: 'cancelled'} : item)),
      );
      setConfirmTarget(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  const openRescheduleModal = (booking) => {
    setRescheduleTarget(booking);
    setRescheduleForm({
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
    });
    setRescheduleError('');
  };

  const handleConfirmReschedule = async (event) => {
    event.preventDefault();
    if (!rescheduleTarget) return;
    if (!rescheduleForm.date || !rescheduleForm.startTime || !rescheduleForm.endTime) {
      setRescheduleError('Thông tin chưa hợp lệ');
      return;
    }
    if (rescheduleForm.endTime <= rescheduleForm.startTime) {
      setRescheduleError('Giờ kết thúc phải sau giờ bắt đầu');
      return;
    }
    setRescheduling(true);
    setRescheduleError('');
    try {
      const response = await fetch(`/api/bookings/${rescheduleTarget.id}/reschedule`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(rescheduleForm),
      });
      const result = await response.json();
      if (!response.ok) {
        setRescheduleError(result.error || 'Không thể đổi giờ lịch');
        return;
      }
      setBookings((prev) =>
        prev.map((item) =>
          item.id === rescheduleTarget.id
            ? {...item, date: result.date, startTime: result.startTime, endTime: result.endTime}
            : item,
        ),
      );
      setRescheduleTarget(null);
    } catch {
      setRescheduleError('Có lỗi xảy ra khi đổi giờ lịch');
    } finally {
      setRescheduling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error && <p className="feedback error">{error}</p>}

      {loading ? (
        <p className="muted-text">Đang tải lịch đặt...</p>
      ) : bookings.length === 0 ? (
        <p className="muted-text">Chưa có lịch đặt nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="status-row">
                  <span className={`status-badge ${isBooked ? 'booked' : 'cancelled'}`}>
                    {isBooked ? 'Đã đặt' : 'Đã hủy'}
                  </span>
                  {booking.seriesId && <span className="series-badge">Lặp hằng tuần</span>}
                </div>
                {isBooked && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => openRescheduleModal(booking)}
                    >
                      Đổi giờ
                    </button>
                    <button
                      type="button"
                      className="btn-cancel"
                      onClick={() => setConfirmTarget(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmTarget && (
        <div className="modal-backdrop" role="presentation" onClick={() => !cancelling && setConfirmTarget(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc muốn hủy lịch &ldquo;{confirmTarget.title}&rdquo; tại {confirmTarget.roomName} vào{' '}
              {formatDateVN(confirmTarget.date)} ({confirmTarget.startTime}–{confirmTarget.endTime})?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setConfirmTarget(null)}
              >
                Quay lại
              </button>
              {confirmTarget.seriesId ? (
                <>
                  <button
                    type="button"
                    className="btn-cancel"
                    disabled={cancelling}
                    onClick={() => handleConfirmCancel('single')}
                  >
                    {cancelling ? 'Đang hủy...' : 'Chỉ hủy buổi này'}
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={cancelling}
                    onClick={() => handleConfirmCancel('following')}
                  >
                    {cancelling ? 'Đang hủy...' : 'Hủy các buổi còn lại'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={cancelling}
                  onClick={() => handleConfirmCancel('single')}
                >
                  {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {rescheduleTarget && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => !rescheduling && setRescheduleTarget(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reschedule-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="reschedule-dialog-title" className="modal-title">
              Đổi giờ lịch
            </h2>
            <p className="modal-body">
              {rescheduleTarget.title} · {rescheduleTarget.roomName}
            </p>
            <form onSubmit={handleConfirmReschedule} className="booking-form">
              <div className="form-field">
                <label className="field-label">Ngày mới</label>
                <DateField
                  value={rescheduleForm.date}
                  onChange={(nextDate) => setRescheduleForm((prev) => ({...prev, date: nextDate}))}
                  ariaLabel="Ngày mới"
                />
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="reschedule-start" className="field-label">Từ</label>
                  <input
                    id="reschedule-start"
                    type="time"
                    value={rescheduleForm.startTime}
                    onChange={(event) =>
                      setRescheduleForm((prev) => ({...prev, startTime: event.target.value}))
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="reschedule-end" className="field-label">Đến</label>
                  <input
                    id="reschedule-end"
                    type="time"
                    value={rescheduleForm.endTime}
                    onChange={(event) =>
                      setRescheduleForm((prev) => ({...prev, endTime: event.target.value}))
                    }
                  />
                </div>
              </div>
              {rescheduleError && <p className="feedback error">{rescheduleError}</p>}
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={rescheduling}
                  onClick={() => setRescheduleTarget(null)}
                >
                  Quay lại
                </button>
                <button type="submit" className="btn-primary" disabled={rescheduling}>
                  {rescheduling ? 'Đang lưu...' : 'Lưu giờ mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
