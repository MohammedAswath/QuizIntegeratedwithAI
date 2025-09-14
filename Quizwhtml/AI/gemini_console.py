import google.generativeai as genai
from config import API_KEY

def main():
    try:
        # Configure the Gemini API with safety settings
        genai.configure(api_key=API_KEY)
        
        # List available models
        print("Available models:")
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(f"- {m.name}")
        
        # Initialize the model with the full name
        model = genai.GenerativeModel('models/gemini-2.5-flash')
        
        print("\nWelcome to Gemini AI Console!")
        print("Type 'exit' to quit the program")
        print("-" * 50)
        
        while True:
            # Get user input
            user_input = input("\nEnter your question: ")
            
            # Check if user wants to exit
            if user_input.lower() == 'exit':
                print("Goodbye!")
                break
            
            try:
                # Generate response with safety settings
                response = model.generate_content(
                    user_input,
                    safety_settings=[
                        {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                        {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                        {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                        {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                    ]
                )
                
                # Print the response
                print("\nGemini's response:")
                print("-" * 50)
                print(response.text)
                print("-" * 50)
                
            except Exception as e:
                print(f"An error occurred while generating response: {str(e)}")
                
    except Exception as e:
        print(f"An error occurred during setup: {str(e)}")
        print("\nPlease make sure:")
        print("1. Your API key is valid")
        print("2. You have enabled the Gemini API in your Google Cloud Console")
        print("3. You have a working internet connection")

if __name__ == "__main__":
    main() 