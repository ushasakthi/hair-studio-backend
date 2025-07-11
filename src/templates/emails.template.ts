export class EmailTemplateService {
  async SendPassword(name: string, email: string, password: string) {
    const emailBody = `<div>
    <h4>Dear ${name},</h4>
    <p>Thank you for choosing our services! To ensure the security of your account, we kindly request that you verify your email address.</p>
    <p></p>

    <h4>Username : ${email}</h4>
    <h4>Password : ${password}</h4>

    <p> Once your email address has been successfully verified, you will gain access to all the features and benefits our platform has to offer. </p>
    
    <p> To verify your account, please visit the following link: https://test </p>

    <p> <b>Note:</b> For security reasons, please do not share this password with anyone. </p>

    <h4>Best Regards, </br> <p>Team Angel Salon</p></h4>
</div>`;

    return emailBody;
  }

  async confirmRegistration(name: string, email: string) {
    const emailBody = `<div>
    <h4>Dear ${name},</h4>
    <p>Thank you for choosing our services! To ensure the security of your account, we kindly request that you verify your email address.</p>
    <p></p>

    <h4>Username : ${email}</h4>

    <p> Once your email address has been successfully verified, you will gain access to all the features and benefits our platform has to offer. </p>
    
    <p> To verify your account, please visit the following link: https://test </p>

    <p> <b>Note:</b> For security reasons, please do not share this password with anyone. </p>

    <h4>Best Regards, </br> <p>Team Angel Salon</p></h4>
</div>`;

    return emailBody;
  }

  async resetPasswordRequest(name: string, email: string, code: string) {
    const emailBody = `
    <h4>Hi ${name},</h4>

    <p>You've recently requested to reset your password for your account.
    Click the button below to proceed:</p>
    <p></p>
    
    <a href=http://localhost:4200/account/reset-password?email=${email}&code=${code}" style="
    background-color: #007bff;
    color: white;
    padding: 10px 20px;
    text-decoration: none;
    border-radius: 5px;
    display: inline-block;
    ">Reset Password</a>
    
    <p>If the button above doesn't work, paste this link into your browser:<br/>
    <a href="http://localhost:4200/account/reset-password?email=${email}&code=${code}">
    http://localhost:4200/account/reset-password?email=${email}&code=${code}</a></p>

    <p>If you did not request this, please ignore this email.</p>

    <p>Thanks,<br/>Team Angel Salon</p>`;

    return emailBody;
  }

  async notifyCustomerBookingCreation(
    name: string,
    serviceName: string,
    bookingCode: string,
    slotFrom: string,
    slotTo: string,
    bookingDate: string,
  ) {
    const emailBody = `
    <h4>Hi ${name},</h4>

   <p> Thank you for booking <strong>${serviceName}</strong>. Your booking has been successfully created.</p>
     <p>
        <strong>Booking Code:</strong> ${bookingCode}
      </p>
         <p>
        <strong>Booking Date & Time:</strong> ${bookingDate} ${slotFrom} - ${slotTo}
      </p>
     
    
     <p>
        We will notify you as soon as the booking is confirmed by the service provider.
      </p>

      <p>
        To view or manage your booking, please log in or register on our system.
      </p>

    <a href=http://localhost:4200/account/login style="display: inline-block;
        padding: 12px 20px;
        margin-top: 20px;
        background-color: #28a745;
        color: #ffffff !important;
        text-decoration: none;
        border-radius: 5px;
        font-weight: bold;
    ">Login/Register</a>

    <p>If you have any questions, feel free to contact our support team.</p>

    <p>Thanks,<br/>Team Angel Salon</p>`;

    return emailBody;
  }

  async bookingConfirmationNotification(
    name: string,
    serviceName: string,
    bookingCode: string,
    slotFrom: string,
    slotTo: string,
    bookingDate: string,
  ) {
    const emailBody = `
    <h4>Hi ${name},</h4>

      <p>
        We're happy to let you know that your booking for <strong>${serviceName}</strong> has been <strong>confirmed</strong>.
      </p>
     <p>
        <strong>Booking Code:</strong> ${bookingCode}
      </p>
         <p>
        <strong>Booking Date & Time:</strong> ${bookingDate} ${slotFrom} - ${slotTo}
      </p>
     
    
     <p>
        You can view your profile and manage your bookings by logging into the system.
      </p>

    <a href=http://localhost:4200/account/login style="display: inline-block;
        padding: 12px 20px;
        margin-top: 20px;
        background-color: #28a745;
        color: #ffffff !important;
        text-decoration: none;
        border-radius: 5px;
        font-weight: bold;
    ">Login/Register</a>

    <p>If you have any questions, feel free to contact our support team.</p>

    <p>Thanks,<br/>Team Angel Salon</p>`;

    return emailBody;
  }

  async bookingActiveNotification(
    name: string,
    serviceName: string,
    customerName: string,
    bookingCode: string,
    slotFrom: string,
    slotTo: string,
  ) {
    const emailBody = `
    <h4>Hi ${name},</h4>

      <p>
        A booking that has been assigned to you is now <strong>active</strong>. Please review the details below and proceed accordingly.
      </p>

      <div>
        <p style="margin: 6px 0;"><strong>Service:</strong> ${serviceName}</p>
        <p style="margin: 6px 0;"><strong>Customer:</strong> ${customerName}</p>
        <p style="margin: 6px 0;"><strong>Booking Code:</strong> ${bookingCode}</p>
        <p style="margin: 6px 0;"><strong>Scheduled Time:</strong> ${slotFrom} - ${slotTo}</p>
      </div>

     <p>
        You can view this booking by logging into the system.
      </p>

    <a href=http://localhost:4200/account/login style="display: inline-block;
        padding: 12px 20px;
        margin-top: 20px;
        background-color: #28a745;
        color: #ffffff !important;
        text-decoration: none;
        border-radius: 5px;
        font-weight: bold;
    ">   Go to Staff Dashboard</a>

    <p>This is an automated message. Please do not reply directly.</p>

    <p>Thanks,<br/>Team Angel Salon</p>`;

    return emailBody;
  }

  async resheduledBooking(
    name: string,
    serviceName: string,
    bookingCode: string,
    slotFrom: string,
    slotTo: string,
    bookingDate: string,
  ) {
    const emailBody = `
    <h4>Hi ${name},</h4>

      <p>
        We would like to inform you that your booking for <strong>${serviceName}</strong> has been <strong>rescheduled</strong>.
      </p>
       <div>
        <p style="margin: 6px 0;"><strong>Service:</strong> ${serviceName}</p>
        <p style="margin: 6px 0;"><strong>Booking Code:</strong> ${bookingCode}</p>
        <p style="margin: 6px 0;"><strong>Scheduled Time:</strong> ${slotFrom} - ${slotTo}</p>
      </div>
     
    
     <p>
        We apologize for any inconvenience and appreciate your understanding. You can view or manage your booking by logging into your profile.
      </p>

    <a href=http://localhost:4200/account/login style="display: inline-block;
        padding: 12px 20px;
        margin-top: 20px;
        background-color: #28a745;
        color: #ffffff !important;
        text-decoration: none;
        border-radius: 5px;
        font-weight: bold;
    ">Login to View Booking</a>

    <p>If you have any questions, feel free to contact our support team.</p>

    <p>Thanks,<br/>Team Angel Salon</p>`;

    return emailBody;
  }
}
