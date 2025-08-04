from app import db
from datetime import datetime
import secrets
import json

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    mobile = db.Column(db.String(15), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    invitations = db.relationship('Invitation', backref='user', lazy=True, cascade='all, delete-orphan')

class OTP(db.Model):
    __tablename__ = 'otps'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), nullable=False)
    otp_code = db.Column(db.String(6), nullable=False)
    purpose = db.Column(db.String(20), nullable=False, default='verification')
    is_used = db.Column(db.Boolean, default=False)
    expires_at = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class EventType(db.Model):
    __tablename__ = 'event_types'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)
    display_name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    icon = db.Column(db.String(50))
    color = db.Column(db.String(7))
    is_active = db.Column(db.Boolean, default=True)
    sort_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Template(db.Model):
    __tablename__ = 'templates'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    event_type = db.Column(db.String(50), nullable=False)
    style = db.Column(db.String(50))
    color_scheme = db.Column(db.String(50))
    preview_image = db.Column(db.String(255))
    is_active = db.Column(db.Boolean, default=True)
    usage_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Invitation(db.Model):
    __tablename__ = 'invitations'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    event_type = db.Column(db.String(50), nullable=False)
    template_id = db.Column(db.String(50), nullable=False)
    event_data = db.Column(db.Text, nullable=False)  # JSON string
    share_url = db.Column(db.String(100), unique=True, nullable=False)
    view_count = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    rsvps = db.relationship('RSVP', backref='invitation', lazy=True, cascade='all, delete-orphan')

class RSVP(db.Model):
    __tablename__ = 'rsvps'
    
    id = db.Column(db.Integer, primary_key=True)
    invitation_id = db.Column(db.Integer, db.ForeignKey('invitations.id'), nullable=False)
    guest_name = db.Column(db.String(100), nullable=False)
    guest_email = db.Column(db.String(120))
    guest_phone = db.Column(db.String(15))
    response = db.Column(db.String(20), nullable=False)  # 'yes', 'no', 'maybe'
    guest_count = db.Column(db.Integer, default=1)
    message = db.Column(db.Text)
    responded_at = db.Column(db.DateTime, default=datetime.utcnow)

def init_sample_data():
    """Initialize the database with sample templates and event types"""
    
    # Sample Event Types
    event_types = [
        {
            'name': 'wedding',
            'display_name': 'Wedding',
            'description': 'Celebrate the union of two hearts',
            'icon': 'fas fa-heart',
            'color': '#e91e63',
            'sort_order': 1
        },
        {
            'name': 'birthday',
            'display_name': 'Birthday Party',
            'description': 'Celebrate another year of life',
            'icon': 'fas fa-birthday-cake',
            'color': '#ff9800',
            'sort_order': 2
        },
        {
            'name': 'anniversary',
            'display_name': 'Anniversary',
            'description': 'Celebrate years of togetherness',
            'icon': 'fas fa-heart',
            'color': '#9c27b0',
            'sort_order': 3
        },
        {
            'name': 'babyshower',
            'display_name': 'Baby Shower',
            'description': 'Welcome the new arrival',
            'icon': 'fas fa-baby',
            'color': '#2196f3',
            'sort_order': 4
        },
        {
            'name': 'graduation',
            'display_name': 'Graduation Party',
            'description': 'Celebrate academic achievements',
            'icon': 'fas fa-graduation-cap',
            'color': '#4caf50',
            'sort_order': 5
        },
        {
            'name': 'retirement',
            'display_name': 'Retirement Party',
            'description': 'Honor years of dedicated service',
            'icon': 'fas fa-chair',
            'color': '#795548',
            'sort_order': 6
        }
    ]
    
    for event_type_data in event_types:
        if not EventType.query.filter_by(name=event_type_data['name']).first():
            event_type = EventType(**event_type_data)
            db.session.add(event_type)
    
    # Sample Templates
    templates = [
        # Wedding Templates
        {
            'name': 'Elegant Rose Gold',
            'description': 'Beautiful rose gold themed wedding invitation',
            'event_type': 'wedding',
            'style': 'elegant',
            'color_scheme': 'rose',
            'preview_image': 'https://via.placeholder.com/300x400/E8B4B8/FFFFFF?text=Elegant+Rose+Gold'
        },
        {
            'name': 'Classic White',
            'description': 'Timeless classic white wedding invitation',
            'event_type': 'wedding',
            'style': 'classic',
            'color_scheme': 'gold',
            'preview_image': 'https://via.placeholder.com/300x400/FFD700/000000?text=Classic+White'
        },
        # Birthday Templates
        {
            'name': 'Fun & Colorful',
            'description': 'Vibrant and playful birthday invitation',
            'event_type': 'birthday',
            'style': 'fun',
            'color_scheme': 'rainbow',
            'preview_image': 'https://via.placeholder.com/300x400/FF69B4/FFFFFF?text=Fun+%26+Colorful'
        },
        {
            'name': 'Elegant Birthday',
            'description': 'Sophisticated birthday celebration invitation',
            'event_type': 'birthday',
            'style': 'elegant',
            'color_scheme': 'gold',
            'preview_image': 'https://via.placeholder.com/300x400/FFD700/000000?text=Elegant+Birthday'
        },
        # Other Templates
        {
            'name': 'Golden Anniversary',
            'description': 'Perfect for milestone anniversaries',
            'event_type': 'anniversary',
            'style': 'elegant',
            'color_scheme': 'gold',
            'preview_image': 'https://via.placeholder.com/300x400/FFD700/000000?text=Golden+Anniversary'
        },
        {
            'name': 'Sweet Baby Shower',
            'description': 'Adorable baby shower invitation',
            'event_type': 'babyshower',
            'style': 'cute',
            'color_scheme': 'pink',
            'preview_image': 'https://via.placeholder.com/300x400/FFB6C1/000000?text=Sweet+Baby+Shower'
        },
        {
            'name': 'Graduation Success',
            'description': 'Celebrate academic achievements',
            'event_type': 'graduation',
            'style': 'modern',
            'color_scheme': 'blue',
            'preview_image': 'https://via.placeholder.com/300x400/4169E1/FFFFFF?text=Graduation+Success'
        },
        {
            'name': 'Retirement Celebration',
            'description': 'Honor years of dedicated service',
            'event_type': 'retirement',
            'style': 'classic',
            'color_scheme': 'gold',
            'preview_image': 'https://via.placeholder.com/300x400/FFD700/000000?text=Retirement+Celebration'
        }
    ]
    
    for template_data in templates:
        if not Template.query.filter_by(name=template_data['name']).first():
            template = Template(**template_data)
            db.session.add(template)
    
    db.session.commit()
    print("Sample data initialized successfully!")
