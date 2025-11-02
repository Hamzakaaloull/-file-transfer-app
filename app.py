import os
import uuid
import time
import shutil
from flask import Flask, render_template, request, jsonify, send_file, send_from_directory
from datetime import datetime
import zipfile
import io

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your_secret_key_here'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['SHARED_PACKETS'] = 'shared_packets'
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB max file size

# Create necessary directories
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(app.config['SHARED_PACKETS'], exist_ok=True)

# Store active packets
active_packets = {}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    packet_name = request.form.get('packet_name', '')
    upload_type = request.form.get('upload_type', 'shared')  # 'shared' or 'packet'
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if upload_type == 'packet' and not packet_name:
        return jsonify({'error': 'Packet name required for packet upload'}), 400
    
    # Handle packet upload
    if upload_type == 'packet':
        if packet_name not in active_packets:
            packet_id = str(uuid.uuid4())
            packet_folder = os.path.join(app.config['SHARED_PACKETS'], packet_id)
            os.makedirs(packet_folder, exist_ok=True)
            
            active_packets[packet_name] = {
                'id': packet_id,
                'folder': packet_folder,
                'created_at': time.time(),
                'files': [],
                'total_size': 0
            }
        
        packet = active_packets[packet_name]
        filename = str(uuid.uuid4()) + '_' + file.filename
        file_path = os.path.join(packet['folder'], filename)
        file.save(file_path)
        
        file_size = os.path.getsize(file_path)
        packet['files'].append({
            'id': filename,
            'name': file.filename,
            'size': file_size,
            'uploaded_at': time.time()
        })
        packet['total_size'] += file_size
        
        return jsonify({
            'message': f'File uploaded to packet "{packet_name}" successfully',
            'file_id': filename,
            'filename': file.filename,
            'packet_name': packet_name,
            'packet_id': packet['id']
        })
    
    else:  # Shared upload (default)
        shared_folder = os.path.join(app.config['UPLOAD_FOLDER'], 'shared')
        os.makedirs(shared_folder, exist_ok=True)
        
        filename = str(uuid.uuid4()) + '_' + file.filename
        file_path = os.path.join(shared_folder, filename)
        file.save(file_path)
        
        return jsonify({
            'message': 'File uploaded successfully',
            'file_id': filename,
            'filename': file.filename
        })

@app.route('/download/<file_type>/<file_id>')
def download_file(file_type, file_id):
    if file_type == 'shared':
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], 'shared', file_id)
    else:
        # Find file in packets
        file_path = None
        for packet_name, packet in active_packets.items():
            for file_info in packet['files']:
                if file_info['id'] == file_id:
                    file_path = os.path.join(packet['folder'], file_id)
                    break
            if file_path:
                break
        
        if not file_path or not os.path.exists(file_path):
            return jsonify({'error': 'File not found'}), 404
    
    if os.path.exists(file_path):
        original_filename = '_'.join(file_id.split('_')[1:])
        return send_file(file_path, as_attachment=True, download_name=original_filename)
    else:
        return jsonify({'error': 'File not found'}), 404

@app.route('/download_packet/<packet_name>')
def download_packet(packet_name):
    if packet_name not in active_packets:
        return jsonify({'error': 'Packet not found'}), 404
    
    packet = active_packets[packet_name]
    
    # Simulate processing time for large files
    time.sleep(2)  # Simulate 2 seconds of processing
    
    # Create a zip file in memory for better performance
    zip_buffer = io.BytesIO()
    
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        for file_info in packet['files']:
            file_path = os.path.join(packet['folder'], file_info['id'])
            if os.path.exists(file_path):
                # Use the original filename in the zip
                zip_file.write(file_path, file_info['name'])
    
    zip_buffer.seek(0)
    
    # Send the zip file
    response = send_file(
        zip_buffer,
        as_attachment=True,
        download_name=f'{packet_name}.zip',
        mimetype='application/zip'
    )
    
    # Add headers to help with mobile experience
    response.headers['Content-Type'] = 'application/zip'
    response.headers['Content-Disposition'] = f'attachment; filename="{packet_name}.zip"'
    
    return response

@app.route('/files')
def list_files():
    shared_folder = os.path.join(app.config['UPLOAD_FOLDER'], 'shared')
    
    files = []
    if os.path.exists(shared_folder):
        for filename in os.listdir(shared_folder):
            file_path = os.path.join(shared_folder, filename)
            if os.path.isfile(file_path):
                original_name = '_'.join(filename.split('_')[1:])
                files.append({
                    'id': filename,
                    'name': original_name,
                    'size': os.path.getsize(file_path),
                    'uploaded_at': os.path.getctime(file_path),
                    'type': 'shared'
                })
    
    # Sort files by upload time (newest first)
    files.sort(key=lambda x: x['uploaded_at'], reverse=True)
    
    return jsonify({'files': files})

@app.route('/packets')
def list_packets():
    packets_info = {}
    for packet_name, packet in active_packets.items():
        packets_info[packet_name] = {
            'id': packet['id'],
            'created_at': packet['created_at'],
            'file_count': len(packet['files']),
            'total_size': packet.get('total_size', 0)
        }
    
    return jsonify({'packets': packets_info})

@app.route('/packet_files/<packet_name>')
def list_packet_files(packet_name):
    if packet_name not in active_packets:
        return jsonify({'error': 'Packet not found'}), 404
    
    packet = active_packets[packet_name]
    return jsonify({'files': packet['files']})

@app.route('/create_packet', methods=['POST'])
def create_packet():
    data = request.get_json()
    packet_name = data.get('name', 'New Packet')
    
    if packet_name in active_packets:
        return jsonify({'error': 'Packet already exists'}), 400
    
    packet_id = str(uuid.uuid4())
    packet_folder = os.path.join(app.config['SHARED_PACKETS'], packet_id)
    os.makedirs(packet_folder, exist_ok=True)
    
    active_packets[packet_name] = {
        'id': packet_id,
        'folder': packet_folder,
        'created_at': time.time(),
        'files': [],
        'total_size': 0
    }
    
    return jsonify({
        'packet_id': packet_id,
        'name': packet_name,
        'message': 'Packet created successfully'
    })

@app.route('/clear_shared', methods=['POST'])
def clear_shared():
    shared_folder = os.path.join(app.config['UPLOAD_FOLDER'], 'shared')
    
    if os.path.exists(shared_folder):
        file_count = 0
        for filename in os.listdir(shared_folder):
            file_path = os.path.join(shared_folder, filename)
            if os.path.isfile(file_path):
                os.remove(file_path)
                file_count += 1
        
        return jsonify({
            'message': 'Shared files cleared successfully',
            'cleared_count': file_count
        })
    else:
        return jsonify({'error': 'Shared folder not found'}), 404

@app.route('/clear_packet/<packet_name>', methods=['POST'])
def clear_packet(packet_name):
    if packet_name not in active_packets:
        return jsonify({'error': 'Packet not found'}), 404
    
    packet = active_packets[packet_name]
    
    # Delete all files in the packet
    file_count = 0
    for file_info in packet['files']:
        file_path = os.path.join(packet['folder'], file_info['id'])
        if os.path.exists(file_path):
            os.remove(file_path)
            file_count += 1
    
    # Delete the packet folder
    shutil.rmtree(packet['folder'])
    
    # Remove from active packets
    del active_packets[packet_name]
    
    return jsonify({
        'message': f'Packet "{packet_name}" cleared successfully',
        'cleared_count': file_count
    })

@app.route('/clear_all_packets', methods=['POST'])
def clear_all_packets():
    packet_count = len(active_packets)
    total_files = 0
    
    for packet_name, packet in list(active_packets.items()):
        # Delete all files in the packet
        file_count = 0
        for file_info in packet['files']:
            file_path = os.path.join(packet['folder'], file_info['id'])
            if os.path.exists(file_path):
                os.remove(file_path)
                file_count += 1
        
        total_files += file_count
        
        # Delete the packet folder
        shutil.rmtree(packet['folder'])
        
        # Remove from active packets
        del active_packets[packet_name]
    
    return jsonify({
        'message': 'All packets cleared successfully',
        'cleared_count': packet_count,
        'total_files': total_files
    })

@app.route('/health')
def health_check():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    print("Starting File Transfer App...")
    print("Access the app at: http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)