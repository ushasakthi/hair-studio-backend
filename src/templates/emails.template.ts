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

    <h4>Best Regards, </br> <p>Hair Studio</p></h4>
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

    <h4>Best Regards, </br> <p>Hair Studio</p></h4>
</div>`;

    return emailBody;
  }
}
