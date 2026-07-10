import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendBookingConfirmation({
  to,
  patientName,
  doctorName,
  specialty,
  date,
  startTime,
  endTime,
}: {
  to: string
  patientName: string
  doctorName: string
  specialty: string
  date: string
  startTime: string
  endTime: string
}) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #1e293b; border-radius: 16px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #0ea5e9, #6366f1); padding: 32px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .header p { color: rgba(255,255,255,0.8); margin: 8px 0 0; }
        .body { padding: 32px; }
        .card { background: #0f172a; border-radius: 12px; padding: 24px; margin: 16px 0; border: 1px solid #334155; }
        .label { color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
        .value { color: #f1f5f9; font-size: 16px; font-weight: 600; }
        .badge { display: inline-block; background: #0ea5e920; color: #0ea5e9; padding: 4px 12px; border-radius: 20px; font-size: 13px; margin-bottom: 16px; border: 1px solid #0ea5e940; }
        .btn { display: block; width: fit-content; margin: 24px auto 0; background: linear-gradient(135deg, #0ea5e9, #6366f1); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px; }
        .footer { text-align: center; padding: 24px; color: #64748b; font-size: 13px; border-top: 1px solid #1e293b; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Appointment Confirmed</h1>
          <p>Your booking has been successfully scheduled</p>
        </div>
        <div class="body">
          <p>Hi <strong>${patientName}</strong>,</p>
          <p>Your appointment with <strong>Dr. ${doctorName}</strong> has been confirmed. Here are your details:</p>
          <div class="card">
            <span class="badge">${specialty}</span>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
              <div>
                <div class="label">Doctor</div>
                <div class="value">Dr. ${doctorName}</div>
              </div>
              <div>
                <div class="label">Date</div>
                <div class="value">${date}</div>
              </div>
              <div>
                <div class="label">Time</div>
                <div class="value">${startTime} – ${endTime}</div>
              </div>
              <div>
                <div class="label">Status</div>
                <div class="value" style="color: #22c55e;">✓ Confirmed</div>
              </div>
            </div>
          </div>
          <p style="color: #94a3b8; font-size: 14px;">Please arrive 10 minutes early. You will receive a reminder 24 hours before your appointment.</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/appointments" class="btn">View My Appointments</a>
        </div>
        <div class="footer">MediBook · HealthTech · <a href="${process.env.NEXT_PUBLIC_APP_URL}" style="color: #0ea5e9;">medibook.app</a></div>
      </div>
    </body>
    </html>
  `

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'MediBook <noreply@medibook.app>',
    to,
    subject: `✅ Appointment Confirmed — Dr. ${doctorName} on ${date}`,
    html,
  })
}

export async function sendAppointmentReminder({
  to,
  patientName,
  doctorName,
  date,
  startTime,
}: {
  to: string
  patientName: string
  doctorName: string
  date: string
  startTime: string
}) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #1e293b; border-radius: 16px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #f59e0b, #ef4444); padding: 32px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .body { padding: 32px; }
        .card { background: #0f172a; border-radius: 12px; padding: 24px; margin: 16px 0; border: 1px solid #334155; text-align: center; }
        .time { font-size: 36px; font-weight: 800; color: #f59e0b; }
        .footer { text-align: center; padding: 24px; color: #64748b; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Appointment Tomorrow</h1>
        </div>
        <div class="body">
          <p>Hi <strong>${patientName}</strong>, this is a reminder about your upcoming appointment.</p>
          <div class="card">
            <div style="color: #94a3b8; margin-bottom: 8px;">Dr. ${doctorName}</div>
            <div class="time">${startTime}</div>
            <div style="color: #94a3b8; margin-top: 8px;">${date}</div>
          </div>
          <p style="color: #94a3b8; font-size: 14px;">Please arrive 10 minutes early and bring any relevant medical documents.</p>
        </div>
        <div class="footer">MediBook · <a href="${process.env.NEXT_PUBLIC_APP_URL}/appointments" style="color: #f59e0b;">Manage Appointments</a></div>
      </div>
    </body>
    </html>
  `

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'MediBook <noreply@medibook.app>',
    to,
    subject: `⏰ Reminder: Appointment with Dr. ${doctorName} tomorrow at ${startTime}`,
    html,
  })
}
