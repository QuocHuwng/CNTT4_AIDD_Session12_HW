import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('đổi giờ lịch hợp lệ cập nhật ngày giờ và giải phóng khung giờ cũ', async () => {
  assert.equal((await app.book({date: '2099-07-01', title: 'Họp đổi giờ', startTime: '09:00', endTime: '10:00'})).status, 201);
  const created = (await app.listBookings()).find((item) => item.title === 'Họp đổi giờ');

  const response = await app.api(`/api/bookings/${created.id}/reschedule`, 'PATCH', {
    date: '2099-07-02',
    startTime: '14:00',
    endTime: '15:00',
  });
  assert.equal(response.status, 200);
  assert.equal(response.body.date, '2099-07-02');
  assert.equal(response.body.startTime, '14:00');
  assert.equal(response.body.endTime, '15:00');

  const updated = (await app.listBookings()).find((item) => item.id === created.id);
  assert.equal(updated.date, '2099-07-02');
  assert.equal(updated.startTime, '14:00');
  assert.equal(updated.endTime, '15:00');
  assert.equal(updated.status, 'booked');

  const oldDayRooms = (await app.api('/api/rooms?date=2099-07-01')).body;
  const oldRoom = oldDayRooms.find((room) => room.id === 1);
  assert.equal(oldRoom.bookedSlots.length, 0);

  const newDayRooms = (await app.api('/api/rooms?date=2099-07-02')).body;
  const newRoom = newDayRooms.find((room) => room.id === 1);
  assert.deepEqual(newRoom.bookedSlots, [{startTime: '14:00', endTime: '15:00'}]);
});

test('đổi giờ trùng lên chính khoảng giờ cũ của bản thân vẫn hợp lệ', async () => {
  assert.equal((await app.book({date: '2099-07-03', title: 'Đổi nhích giờ', startTime: '09:00', endTime: '10:00'})).status, 201);
  const created = (await app.listBookings()).find((item) => item.title === 'Đổi nhích giờ');

  const response = await app.api(`/api/bookings/${created.id}/reschedule`, 'PATCH', {
    date: '2099-07-03',
    startTime: '09:30',
    endTime: '10:30',
  });
  assert.equal(response.status, 200);
  const updated = (await app.listBookings()).find((item) => item.id === created.id);
  assert.equal(updated.startTime, '09:30');
  assert.equal(updated.endTime, '10:30');
});

test('từ chối đổi giờ sang khung giờ đã có người khác đặt', async () => {
  assert.equal((await app.book({date: '2099-07-04', title: 'Lịch giữ chỗ', startTime: '09:00', endTime: '10:00'})).status, 201);
  assert.equal((await app.book({date: '2099-07-04', title: 'Lịch cần đổi', startTime: '11:00', endTime: '12:00'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch cần đổi');

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    date: '2099-07-04',
    startTime: '09:30',
    endTime: '10:30',
  });
  assert.equal(response.status, 409);
  assert.equal(response.body.error, 'Phòng đã có người đặt trong giờ này');

  const unchanged = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(unchanged.startTime, '11:00');
  assert.equal(unchanged.endTime, '12:00');
});

test('từ chối đổi giờ khi dữ liệu không hợp lệ hoặc lịch không tồn tại', async () => {
  assert.equal((await app.book({date: '2099-07-05', title: 'Lịch kiểm lỗi', startTime: '10:00', endTime: '11:00'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch kiểm lỗi');

  const invalidTime = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    date: '2099-07-05',
    startTime: '11:00',
    endTime: '10:00',
  });
  assert.equal(invalidTime.status, 400);

  const notFound = await app.api('/api/bookings/999999/reschedule', 'PATCH', {
    date: '2099-07-05',
    startTime: '13:00',
    endTime: '14:00',
  });
  assert.equal(notFound.status, 404);
  assert.equal(notFound.body.error, 'Không tìm thấy lịch đặt');
});

test('từ chối đổi giờ lịch đã hủy', async () => {
  assert.equal((await app.book({date: '2099-07-06', title: 'Lịch đã hủy'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch đã hủy');
  assert.equal((await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'})).status, 200);

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    date: '2099-07-07',
    startTime: '14:00',
    endTime: '15:00',
  });
  assert.equal(response.status, 409);
  assert.equal(response.body.error, 'Không thể đổi giờ lịch đã hủy');

  const unchanged = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(unchanged.status, 'cancelled');
  assert.equal(unchanged.date, '2099-07-06');
});

test('từ chối đổi giờ lịch đã bắt đầu hoặc trong quá khứ', async () => {
  assert.equal((await app.book({date: '2000-01-10', title: 'Lịch quá khứ', startTime: '09:00', endTime: '10:00'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch quá khứ');

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    date: '2099-07-08',
    startTime: '14:00',
    endTime: '15:00',
  });
  assert.equal(response.status, 409);
  assert.equal(response.body.error, 'Không thể đổi giờ lịch đã bắt đầu');

  const unchanged = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(unchanged.date, '2000-01-10');
  assert.equal(unchanged.startTime, '09:00');
});
