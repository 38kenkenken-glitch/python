from flask import Flask,jsonify,request,render_template
from flask_cors import CORS
import pymysql
import os

app=Flask(__name__)
CORS(app)
db = pymysql.connect(
    host="127.0.0.1",
    user="root",
    password="Kien1314",
    database="myshop"
)
# Simulated user session data
active_sessions = {}
@app.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    cursor = db.cursor()
    query = "SELECT * FROM users WHERE username = %s AND password = %s"
    cursor.execute(query, (username, password))
    user = cursor.fetchone()
    cursor.close()

    if user:
        session_id = generate_session_id()  # Simulated session ID generation
        active_sessions[session_id] = user[0]  # Store user ID in active_sessions
        return jsonify({"status": "success", "session_id": session_id})
    else:
        return jsonify({"status": "failure"})

@app.route('/logout', methods=['POST'])
def logout():
    data = request.json
    session_id = data.get("session_id")
    if session_id in active_sessions:
        active_sessions.pop(session_id)
        return jsonify({"status": "success"})
    else:
        return jsonify({"status": "failure"})
def generate_session_id():
    # Simulated session ID generation, you can replace this with a more secure method
    import uuid
    return str(uuid.uuid4())    

# upload picture加图片
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'gif'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'image' not in request.files:
        return jsonify({'error': 'No file part'})

    file = request.files['image']

    if file.filename == '':
        return jsonify({'error': 'No selected file'})

    if file and allowed_file(file.filename):
        filename = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
        file.save(filename)

        db_cursor = db.cursor()
        db_cursor.execute("INSERT INTO uploaded_images (image_name) VALUES (%s)", (file.filename,))
        db.commit()

        return jsonify({'message': 'File uploaded and inserted into the database'}),200

    return jsonify({'error': 'Invalid file format'}),404

# 显示照片
@app.route('/get_images',methods=['POST'])
def get_images():
    db_cursor = db.cursor()
    db_cursor.execute("SELECT image_name FROM uploaded_images")
    image_names=[row[0] for row in db_cursor.fetchall()]
    return jsonify({'image_names': image_names}),200

#显示标题
@app.route("/get_foodCaption",methods=['POST'])
def get_foodCaption():
    db_cursor3 = db.cursor()
    db_cursor3.execute("SELECT caption_name,input_type,create_time FROM food_caption")
    food_caption = [{'caption':row[0],'inputType':row[1],'createTime':row[2]} for row in db_cursor3.fetchall()]

    db_cursor1 = db.cursor()
    db_cursor1.execute("SELECT category_name FROM f_category")
    food_categorys = [row[0] for row in db_cursor1.fetchall()]

    db_cursor2 = db.cursor()
    db_cursor2.execute("SELECT status_value,status_name FROM f_status")
    food_status = [{'value':row[0],'status':row[1]} for row in db_cursor2.fetchall()]
    data ={
        'food_categorys':food_categorys,
        'food_captions':food_caption,
        'food_status':food_status
    }    
    
    return jsonify(data),200
#新增食物上架
UPLOAD_FOLDER1 = 'uploads/showFood'
ALLOWED_EXTENSIONS1 = {'jpg', 'jpeg', 'png', 'gif'}

app.config['UPLOAD_FOLDER1'] = UPLOAD_FOLDER1

def allowed_file1(filename1):
    return '.' in filename1 and filename1.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS1
@app.route('/add_food', methods=['POST'])
def add_food():
    food_name = request.form.get('food_name')
    food_price = request.form.get('food_price')
    food_quantity = request.form.get('food_quantity')
    category = request.form.get('category')
    food_status = request.form.get('food_status')

    if 'food_image' not in request.files:
        return jsonify({'error': 'No file part'})

    file = request.files['food_image']

    if file.filename == '':
        return jsonify({'error': 'No selected file'})

    if file and allowed_file1(file.filename):
        filename = os.path.join(app.config['UPLOAD_FOLDER1'], file.filename)
        file.save(filename)

        cursor = db.cursor()
        insert_query = "INSERT INTO detail_food (food_image,food_name, food_price, food_quantity, category, food_status, created_at, updated_at, deleted_at) VALUES (%s, %s, %s, %s, %s, %s, NOW(), NOW(), NULL)"
        cursor.execute(insert_query, (filename,food_name, food_price, food_quantity, category, food_status))
        db.commit()

        return jsonify({'message': 'Food added successfully'}),200

    return jsonify({'error': 'Invalid file format'}),404

#show食物资料
@app.route('/show_food', methods=['POST'])
def show_food():
   
    # db_cursor = db.cursor()
    # show_query ="SELECT food_image, food_name, food_price, food_quantity, category, food_status, created_at, updated_at, deleted_at FROM detail_food"
    # db_cursor.execute(show_query)
    # food_data = db_cursor.fetchall()
    selected_category = request.form.get('category', 'all')  # 获取筛选的类别，默认为 'all'

    db_cursor = db.cursor()
    
    if selected_category == 'all':
        show_query = "SELECT food_image, food_name, food_price, food_quantity, category, food_status, created_at, updated_at, deleted_at FROM detail_food"
        db_cursor.execute(show_query)
    else:
        show_query = "SELECT food_image, food_name, food_price, food_quantity, category, food_status, created_at, updated_at, deleted_at FROM detail_food WHERE category = %s"
        db_cursor.execute(show_query, (selected_category,))
    
    food_data = db_cursor.fetchall()
    
    food_list = []
    for row in food_data:
        food_info = {
            'food_image': row[0],
            'food_name': row[1],
            'food_price': row[2],
            'food_quantity': row[3],
            'category': row[4],
            'food_status': row[5],
            'created_at': row[6],
            'updated_at': row[7],
            'deleted_at': row[8]
        }
        food_list.append(food_info)

    if food_list:
        return jsonify({'food_info': food_list}),200
    else:
        return jsonify({'error': 'Food not found'}),404
# 显示筛选
@app.route('/get_categories', methods=['GET'])
def get_categories():
    db_cursor = db.cursor()
    db_cursor.execute("SELECT DISTINCT Category FROM detail_food")
    categories = [row[0] for row in db_cursor.fetchall()]
    return jsonify({'categories': categories}), 200    

if __name__ == '__main__':
    app.run()

