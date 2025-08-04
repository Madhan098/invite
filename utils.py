import random
import string
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os

def generate_otp():
    """Generate a 6-digit OTP"""
    return ''.join(random.choices(string.digits, k=6))

def send_otp_email(email, otp):
    """Send OTP via email (development mode - prints to console)"""
    # In development mode, just print the OTP to console
    print(f"\n=== OTP EMAIL ===")
    print(f"To: {email}")
    print(f"OTP Code: {otp}")
    print(f"================\n")
    
    # In production, you would implement actual email sending:
    # try:
    #     msg = MIMEMultipart()
    #     msg['From'] = os.environ.get('MAIL_DEFAULT_SENDER', 'noreply@eventcraftpro.com')
    #     msg['To'] = email
    #     msg['Subject'] = "EventCraftPro - Your OTP Code"
    #     
    #     body = f"""
    #     Your OTP code is: {otp}
    #     
    #     This code will expire in 10 minutes.
    #     
    #     Best regards,
    #     EventCraftPro Team
    #     """
    #     
    #     msg.attach(MIMEText(body, 'plain'))
    #     
    #     server = smtplib.SMTP(os.environ.get('MAIL_SERVER', 'localhost'), 587)
    #     server.starttls()
    #     server.login(os.environ.get('MAIL_USERNAME'), os.environ.get('MAIL_PASSWORD'))
    #     text = msg.as_string()
    #     server.sendmail(msg['From'], email, text)
    #     server.quit()
    #     
    #     return True
    # except Exception as e:
    #     print(f"Failed to send email: {e}")
    #     return False
    
    return True

def validate_event_data(event_type, data):
    """Validate event data based on event type"""
    required_fields = {
        'wedding': ['brideName', 'groomName', 'eventDate', 'venue'],
        'birthday': ['personName', 'eventDate', 'venue'],
        'anniversary': ['coupleName', 'eventDate', 'venue', 'yearsMarried'],
        'babyshower': ['parentName', 'eventDate', 'venue'],
        'graduation': ['graduateName', 'eventDate', 'venue', 'degree'],
        'retirement': ['retireeeName', 'eventDate', 'venue', 'yearsOfService']
    }
    
    required = required_fields.get(event_type, [])
    missing_fields = []
    
    for field in required:
        if field not in data or not data[field]:
            missing_fields.append(field)
    
    return len(missing_fields) == 0, missing_fields

def format_event_data(event_type, data):
    """Format event data for display"""
    formatted = {}
    
    if event_type == 'wedding':
        formatted['title'] = f"{data.get('brideName', '')} & {data.get('groomName', '')}"
        formatted['subtitle'] = "Wedding Invitation"
    elif event_type == 'birthday':
        formatted['title'] = f"{data.get('personName', '')}'s Birthday"
        formatted['subtitle'] = "Birthday Party Invitation"
    elif event_type == 'anniversary':
        years = data.get('yearsMarried', '')
        formatted['title'] = f"{data.get('coupleName', '')}"
        formatted['subtitle'] = f"{years} Anniversary Celebration"
    elif event_type == 'babyshower':
        formatted['title'] = f"Baby Shower for {data.get('parentName', '')}"
        formatted['subtitle'] = "Baby Shower Invitation"
    elif event_type == 'graduation':
        formatted['title'] = f"{data.get('graduateName', '')}'s Graduation"
        formatted['subtitle'] = f"Graduation Party - {data.get('degree', '')}"
    elif event_type == 'retirement':
        years = data.get('yearsOfService', '')
        formatted['title'] = f"{data.get('retireeeName', '')}'s Retirement"
        formatted['subtitle'] = f"Celebrating {years} Years of Service"
    
    formatted['date'] = data.get('eventDate', '')
    formatted['time'] = data.get('eventTime', '')
    formatted['venue'] = data.get('venue', '')
    formatted['address'] = data.get('address', '')
    formatted['description'] = data.get('description', '')
    
    return formatted
