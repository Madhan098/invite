from flask import render_template, request, jsonify, session, redirect, url_for, flash
from werkzeug.security import generate_password_hash, check_password_hash
from app import app, db
from models import User, OTP, Invitation, Template, EventType, RSVP
from utils import send_otp_email, generate_otp
from datetime import datetime, timedelta
import json
import random
import string

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/auth')
def auth():
    return render_template('auth/login.html')

@app.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'Invalid request data'
            })
        
        # Check if user already exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({
                'success': False,
                'message': 'Email already registered'
            })
        
        if User.query.filter_by(mobile=data['mobile']).first():
            return jsonify({
                'success': False,
                'message': 'Mobile number already registered'
            })
        
        # Create new user
        user = User(
            name=data['name'],
            mobile=data['mobile'],
            email=data['email'],
            password_hash=generate_password_hash(data['password'])
        )
        db.session.add(user)
        db.session.commit()
        
        # Generate and send OTP
        otp_code = generate_otp()
        otp = OTP(
            email=data['email'],
            otp_code=otp_code,
            expires_at=datetime.utcnow() + timedelta(minutes=10)
        )
        db.session.add(otp)
        db.session.commit()
        
        # Send OTP email (in development, this will print to console)
        send_otp_email(data['email'], otp_code)
        
        session['temp_email'] = data['email']
        
        return jsonify({
            'success': True,
            'message': 'OTP sent to your email',
            'otp': otp_code  # Only for development
        })
    except Exception as e:
        app.logger.error(f"Registration error: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'An error occurred during registration'
        })

@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'Invalid request data'
            })
            
        user = User.query.filter_by(email=data['email']).first()
        
        if user and check_password_hash(user.password_hash, data['password']):
            if not user.is_verified:
                # Generate and send OTP for verification
                otp_code = generate_otp()
                otp = OTP(
                    email=data['email'],
                    otp_code=otp_code,
                    expires_at=datetime.utcnow() + timedelta(minutes=10)
                )
                db.session.add(otp)
                db.session.commit()
                
                send_otp_email(data['email'], otp_code)
                session['temp_email'] = data['email']
                
                return jsonify({
                    'success': True,
                    'need_verification': True,
                    'message': 'OTP sent for verification',
                    'otp': otp_code  # Only for development
                })
            else:
                session['user_id'] = user.id
                return jsonify({'success': True, 'verified': True})
        else:
            return jsonify({'success': False, 'message': 'Invalid credentials'})
    except Exception as e:
        app.logger.error(f"Login error: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'An error occurred during login'
        })

@app.route('/verify-otp', methods=['POST'])
def verify_otp():
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'Invalid request data'
            })
            
        email = session.get('temp_email')
        
        if not email:
            return jsonify({'success': False, 'message': 'Session expired'})
        
        otp = OTP.query.filter_by(
            email=email, 
            otp_code=data['otp'],
            is_used=False
        ).first()
        
        if otp and otp.expires_at > datetime.utcnow():
            # Mark OTP as used
            otp.is_used = True
            
            # Mark user as verified
            user = User.query.filter_by(email=email).first()
            if user:
                user.is_verified = True
                db.session.commit()
                
                session['user_id'] = user.id
                session.pop('temp_email', None)
                
                return jsonify({'success': True})
            else:
                return jsonify({'success': False, 'message': 'User not found'})
        else:
            return jsonify({'success': False, 'message': 'Invalid or expired OTP'})
    except Exception as e:
        app.logger.error(f"OTP verification error: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'An error occurred during verification'
        })
    else:
        return jsonify({'success': False, 'message': 'Invalid or expired OTP'})

@app.route('/create-invitation')
def create_invitation():
    if 'user_id' not in session:
        return redirect(url_for('auth'))
    
    event_types = EventType.query.filter_by(is_active=True).order_by(EventType.sort_order).all()
    return render_template('forms/event_form.html', event_types=event_types)

@app.route('/submit-event', methods=['POST'])
def submit_event():
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'Not authenticated'})
        
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data received'})
        
        # Validate required fields
        if 'eventType' not in data:
            return jsonify({'success': False, 'message': 'Event type is required'})
        
        # Store event data in session for template selection
        session['event_data'] = data
        session.permanent = True
        
        return jsonify({'success': True})
        
    except Exception as e:
        app.logger.error(f"Error in submit_event: {str(e)}")
        return jsonify({'success': False, 'message': f'Server error: {str(e)}'})

@app.route('/select-template')
def select_template():
    if 'user_id' not in session:
        return redirect(url_for('auth'))
    
    event_data = session.get('event_data')
    if not event_data:
        flash('Please fill out the event form first')
        return redirect(url_for('create_invitation'))
    
    event_type = event_data.get('eventType', 'wedding')
    templates = Template.query.filter_by(event_type=event_type, is_active=True).all()
    
    return render_template('templates/template_selection.html',
                         event_type=event_type,
                         templates=templates,
                         event_data=event_data)

@app.route('/preview-invitation/<template_id>')
def preview_invitation(template_id):
    if 'user_id' not in session or 'event_data' not in session:
        return redirect(url_for('index'))
    
    event_data = session['event_data']
    template = Template.query.get_or_404(template_id)
    
    return render_template('templates/preview.html',
                         event_data=event_data,
                         template=template)

@app.route('/save-invitation', methods=['POST'])
def save_invitation():
    if 'user_id' not in session or 'event_data' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    data = request.get_json()
    template_id = data['template_id']
    
    # Generate unique share URL
    share_url = ''.join(
        random.choices(string.ascii_letters + string.digits, k=20)
    )
    
    invitation = Invitation(
        user_id=session['user_id'],
        event_type=session['event_data']['eventType'],
        event_data=json.dumps(session['event_data']),
        template_id=template_id,
        share_url=share_url
    )
    
    db.session.add(invitation)
    db.session.commit()
    
    # Clear session data
    session.pop('event_data', None)
    
    return jsonify({
        'success': True,
        'share_url': url_for('view_invitation', share_url=share_url, _external=True)
    })

@app.route('/invitation/<share_url>')
def view_invitation(share_url):
    invitation = Invitation.query.filter_by(share_url=share_url).first_or_404()
    
    # Increment view count
    invitation.view_count += 1
    db.session.commit()
    
    event_data = json.loads(invitation.event_data)
    template = Template.query.get(invitation.template_id)
    
    return render_template('shared/invitation_view.html',
                         event_data=event_data,
                         template=template,
                         invitation=invitation)

@app.route('/rsvp/<share_url>', methods=['POST'])
def rsvp_response(share_url):
    invitation = Invitation.query.filter_by(share_url=share_url).first_or_404()
    data = request.get_json()
    
    rsvp = RSVP(
        invitation_id=invitation.id,
        guest_name=data['guest_name'],
        guest_email=data.get('guest_email'),
        guest_phone=data.get('guest_phone'),
        response=data['response'],
        guest_count=data.get('guest_count', 1),
        message=data.get('message')
    )
    
    db.session.add(rsvp)
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'RSVP submitted successfully'})

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))
