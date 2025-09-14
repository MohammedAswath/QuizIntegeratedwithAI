import google.generativeai as genai
import os
from dotenv import load_dotenv
import json
from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.parse

# Load environment variables
load_dotenv()

# Configure Gemini
API_KEY = os.getenv('GOOGLE_API_KEY')
if not API_KEY:
    print("Warning: GOOGLE_API_KEY not found in environment variables")
    API_KEY = "AIzaSyAdFgrV0ucyovsz1TJeuXmJockU8bI3huA"  # Fallback for testing

genai.configure(api_key=API_KEY)
model = genai.GenerativeModel('models/gemini-2.5-flash')

def generate_quiz(topic, num_questions, difficulty):
    prompt = f"""Generate a quiz about {topic} with {num_questions} questions at {difficulty} difficulty level.
    Return the response in this exact JSON format with no additional text or formatting:
    [
        {{
            "question": "Question text here",
            "options": ["option1", "option2", "option3", "option4"],
            "correctAnswer": 0
        }}
    ]
    Make sure:
    1. Questions are educational and appropriate for {difficulty} level
    2. All 4 options are valid and make sense
    3. The correctAnswer is a number 0-3 indicating the correct option's index
    4. The response is pure JSON with no markdown or other formatting
    """
    
    try:
        response = model.generate_content(prompt)
        # Clean up the response to get valid JSON
        json_str = response.text.strip()
        if json_str.startswith('```json'):
            json_str = json_str[7:-3]  # Remove ```json and ``` markers
        return json.loads(json_str)
    except Exception as e:
        return {"error": str(e)}

def generate_quiz_analysis(quiz_data, student_answers):
    prompt = f"""Analyze the following quiz results and provide a detailed summary:
    
    Quiz Questions: {json.dumps(quiz_data)}
    Student Answers: {json.dumps(student_answers)}
    
    Generate a comprehensive analysis that includes:
    1. Areas of strength (topics/concepts the student excelled in)
    2. Areas for improvement (topics/concepts that need more focus)
    3. Specific recommendations for improvement
    
    Format the response as a JSON object with these sections:
    {{
        "strengths": ["strength 1", "strength 2", ...],
        "weaknesses": ["area 1", "area 2", ...],
        "recommendations": ["recommendation 1", "recommendation 2", ...]
    }}
    
    Make sure to provide detailed, specific feedback in each section.
    """
    
    try:
        response = model.generate_content(prompt)
        # Clean up the response to get valid JSON
        json_str = response.text.strip()
        if json_str.startswith('```json'):
            json_str = json_str[7:-3]  # Remove ```json and ``` markers
        elif json_str.startswith('```'):
            json_str = json_str[3:-3]  # Remove ``` markers
            
        # Parse and validate the JSON structure
        analysis = json.loads(json_str)
        required_fields = ['strengths', 'weaknesses', 'recommendations']
        
        # Ensure all required fields are present and in correct format
        for field in required_fields:
            if field not in analysis:
                analysis[field] = []
            if not isinstance(analysis[field], list):
                analysis[field] = [analysis[field]] if analysis[field] else []
        
        return analysis
    except Exception as e:
        print(f"Error generating analysis: {str(e)}")
        # Return a fallback analysis structure
        return {
            "strengths": ["Analysis generation encountered an error"],
            "weaknesses": ["Please try again or contact support"],
            "recommendations": ["Review the quiz results manually"]
        }

class QuizHandler(BaseHTTPRequestHandler):
    def _set_headers(self):
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_OPTIONS(self):
        self._set_headers()

    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data.decode('utf-8'))

        if self.path == '/generate-quiz':
            topic = data.get('topic', '')
            num_questions = int(data.get('numQuestions', 5))
            difficulty = data.get('difficulty', 'medium')

            quiz = generate_quiz(topic, num_questions, difficulty)
            
            self._set_headers()
            self.wfile.write(json.dumps(quiz).encode())
        
        elif self.path == '/generate-analysis':
            quiz_data = data.get('quizData', [])
            student_answers = data.get('studentAnswers', [])
            
            analysis = generate_quiz_analysis(quiz_data, student_answers)
            
            self._set_headers()
            self.wfile.write(json.dumps(analysis).encode())
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode())

def run_server(port=8000):
    server_address = ('', port)
    httpd = HTTPServer(server_address, QuizHandler)
    print(f"Starting quiz generator server on port {port}...")
    httpd.serve_forever()

if __name__ == '__main__':
    run_server() 