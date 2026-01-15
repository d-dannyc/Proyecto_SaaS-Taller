"""
Servicio de envío de emails para notificaciones del sistema.
Usa SMTP para enviar emails reales (Gmail, Outlook, etc.)
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv

load_dotenv()

# Configuración SMTP desde variables de entorno
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM_EMAIL = os.getenv("SMTP_FROM_EMAIL", SMTP_USER)
SMTP_FROM_NAME = os.getenv("SMTP_FROM_NAME", "SaaS Microempresas")

# URL del frontend para links
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")


def send_email(to_email: str, subject: str, html_content: str) -> bool:
    """
    Envía un email usando SMTP.
    Retorna True si fue exitoso, False si hubo error.
    """
    if not SMTP_USER or not SMTP_PASSWORD:
        print("⚠️ Credenciales SMTP no configuradas. Email no enviado.")
        print(f"   Destinatario: {to_email}")
        print(f"   Asunto: {subject}")
        return False
    
    try:
        # Crear mensaje
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{SMTP_FROM_NAME} <{SMTP_FROM_EMAIL}>"
        msg["To"] = to_email
        
        # Agregar contenido HTML
        html_part = MIMEText(html_content, "html")
        msg.attach(html_part)
        
        # Conectar y enviar
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.sendmail(SMTP_FROM_EMAIL, to_email, msg.as_string())
        
        print(f"✅ Email enviado a: {to_email}")
        return True
        
    except Exception as e:
        print(f"❌ Error enviando email: {e}")
        return False


def send_password_reset_email(to_email: str, token: str, user_name: str = "Usuario") -> bool:
    """
    Envía el email de recuperación de contraseña con el link.
    """
    reset_link = f"{FRONTEND_URL}/reset-password?token={token}"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5; margin: 0; padding: 40px 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }}
            .header {{ background: linear-gradient(135deg, #002F2C 0%, #065F46 100%); color: white; padding: 40px; text-align: center; }}
            .header h1 {{ margin: 0; font-size: 28px; }}
            .content {{ padding: 40px; }}
            .content p {{ color: #374151; line-height: 1.6; margin-bottom: 20px; }}
            .btn {{ display: inline-block; background: #10B981; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; }}
            .btn:hover {{ background: #059669; }}
            .footer {{ background: #f9fafb; padding: 24px 40px; text-align: center; color: #6B7280; font-size: 13px; }}
            .warning {{ background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 12px 16px; margin: 20px 0; color: #92400E; font-size: 14px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔐 Recuperar Contraseña</h1>
            </div>
            <div class="content">
                <p>Hola <strong>{user_name}</strong>,</p>
                <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta. Haz clic en el botón de abajo para crear una nueva contraseña:</p>
                
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{reset_link}" class="btn">Restablecer Contraseña</a>
                </p>
                
                <div class="warning">
                    ⏰ Este enlace expirará en <strong>15 minutos</strong> por seguridad.
                </div>
                
                <p>Si no solicitaste este cambio, puedes ignorar este email. Tu contraseña actual seguirá siendo válida.</p>
                
                <p style="color: #6B7280; font-size: 13px; margin-top: 30px;">
                    Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
                    <a href="{reset_link}" style="color: #10B981; word-break: break-all;">{reset_link}</a>
                </p>
            </div>
            <div class="footer">
                © 2024 SaaS Microempresas. Todos los derechos reservados.
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(
        to_email=to_email,
        subject="🔐 Recuperar tu contraseña - SaaS Microempresas",
        html_content=html_content
    )


def send_welcome_email(to_email: str, user_name: str, empresa_name: str) -> bool:
    """
    Envía email de bienvenida cuando se aprueba una empresa.
    """
    login_link = f"{FRONTEND_URL}/login"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5; margin: 0; padding: 40px 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }}
            .header {{ background: linear-gradient(135deg, #002F2C 0%, #065F46 100%); color: white; padding: 40px; text-align: center; }}
            .header h1 {{ margin: 0; font-size: 28px; }}
            .content {{ padding: 40px; }}
            .content p {{ color: #374151; line-height: 1.6; margin-bottom: 20px; }}
            .btn {{ display: inline-block; background: #10B981; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; }}
            .footer {{ background: #f9fafb; padding: 24px 40px; text-align: center; color: #6B7280; font-size: 13px; }}
            .highlight {{ background: #ECFDF5; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center; }}
            .highlight h2 {{ color: #065F46; margin: 0 0 10px 0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎉 ¡Bienvenido!</h1>
            </div>
            <div class="content">
                <p>Hola <strong>{user_name}</strong>,</p>
                <p>¡Excelentes noticias! Tu solicitud ha sido <strong>aprobada</strong> y tu empresa ya está activa en nuestra plataforma.</p>
                
                <div class="highlight">
                    <h2>{empresa_name}</h2>
                    <p style="margin: 0; color: #10B981; font-weight: 600;">✅ Cuenta Activada</p>
                </div>
                
                <p>Ya puedes acceder a tu panel de administración y comenzar a gestionar tu microempresa:</p>
                
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{login_link}" class="btn">Iniciar Sesión</a>
                </p>
            </div>
            <div class="footer">
                © 2024 SaaS Microempresas. Todos los derechos reservados.
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(
        to_email=to_email,
        subject=f"🎉 ¡Bienvenido a SaaS Microempresas! - {empresa_name}",
        html_content=html_content
    )
