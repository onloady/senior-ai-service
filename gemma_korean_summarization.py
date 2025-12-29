import torch
from datasets import load_dataset
from transformers import (
    AutoTokenizer,
    AutoModelForCausalLM,
    BitsAndBytesConfig,
    pipeline,
    TrainingArguments
)
from peft import LoraConfig, PeftModel
from trl import SFTTrainer
import os

# 1. 개발 환경 설정 및 라이브러리 설치 안내
# 필요한 라이브러리:
# pip install -q -U transformers==4.38.2 datasets==2.18.0 bitsandbytes==0.42.0 peft==0.9.0 trl==0.7.11 accelerate==0.27.2

# 2. 데이터셋 로드 및 준비
print("Loading dataset...")
dataset = load_dataset("daekeun-ml/naver-news-summarization-ko")
train_data = dataset['train']

# 3. 모델 및 토크나이저 설정 (Base Model: google/gemma-2b-it)
BASE_MODEL = "google/gemma-2b-it"

# QLoRA 설정을 위한 BitsAndBytesConfig
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.float16
)

print(f"Loading base model: {BASE_MODEL}")
model = AutoModelForCausalLM.from_pretrained(
    BASE_MODEL,
    device_map="auto",
    quantization_config=bnb_config
)

tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL, add_special_tokens=True)
tokenizer.padding_side = 'right'

# 4. 파인튜닝을 위한 프롬프트 생성 함수 정의
def generate_prompt(example):
    prompt_list = []
    for i in range(len(example['document'])):
        prompt = f"<bos><start_of_turn>user 다음 글을 요약해주세요: {example['document'][i]}<end_of_turn> <start_of_turn>model {example['summary'][i]}<end_of_turn><eos>"
        prompt_list.append(prompt)
    return prompt_list

# 5. QLoRA (LoRA) 설정
lora_config = LoraConfig(
    r=6,
    lora_alpha=8,
    lora_dropout=0.05,
    target_modules=["q_proj", "o_proj", "k_proj", "v_proj", "gate_proj", "up_proj", "down_proj"],
    task_type="CAUSAL_LM",
)

# 6. SFTTrainer를 이용한 학습 설정
print("Setting up SFTTrainer...")
trainer = SFTTrainer(
    model=model,
    train_dataset=train_data,
    max_seq_length=512,
    args=TrainingArguments(
        output_dir="outputs",
        max_steps=3000, # Colab 환경 기준, 필요시 조정
        per_device_train_batch_size=1,
        gradient_accumulation_steps=4,
        optim="paged_adamw_8bit",
        warmup_steps=0.03,
        learning_rate=2e-4,
        fp16=True,
        logging_steps=100,
        push_to_hub=False,
        report_to='none',
    ),
    peft_config=lora_config,
    formatting_func=generate_prompt,
)

# 7. 학습 실행 (GPU 환경에서 실행 권장)
# print("Starting training...")
# trainer.train()

# 8. 모델 저장 및 병합 (학습 완료 후 실행)
def save_and_merge_model(trainer, base_model_name, adapter_path, final_model_path):
    print("Saving adapter...")
    trainer.model.save_pretrained(adapter_path)
    
    print("Merging model...")
    # 메모리 효율을 위해 모델 다시 로드
    base_model = AutoModelForCausalLM.from_pretrained(
        base_model_name,
        device_map='auto',
        torch_dtype=torch.float16
    )
    model_to_merge = PeftModel.from_pretrained(
        base_model,
        adapter_path,
        device_map='auto',
        torch_dtype=torch.float16
    )
    merged_model = model_to_merge.merge_and_unload()
    
    print(f"Saving final merged model to {final_model_path}...")
    merged_model.save_pretrained(final_model_path)
    return final_model_path

# 9. 추론 테스트 (Fine-tuned 모델 사용)
def run_inference(model_path, base_model_name, text):
    print(f"Loading fine-tuned model from {model_path} for inference...")
    finetune_model = AutoModelForCausalLM.from_pretrained(model_path, device_map="auto")
    tokenizer = AutoTokenizer.from_pretrained(base_model_name, add_special_tokens=True)
    
    pipe = pipeline("text-generation", model=finetune_model, tokenizer=tokenizer, max_new_tokens=512)
    
    messages = [
        {
            "role": "user",
            "content": f"다음 글을 요약해주세요:\n\n{text}"
        }
    ]
    prompt = pipe.tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    
    outputs = pipe(
        prompt,
        do_sample=True,
        temperature=0.2,
        top_k=50,
        top_p=0.95,
        add_special_tokens=True
    )
    
    return outputs[0]["generated_text"][len(prompt):]

# 메인 실행 흐름 (예시)
if __name__ == "__main__":
    # 실제 학습을 하려면 아래 주석을 해제하세요.
    trainer.train()
    ADAPTER_MODEL = "lora_adapter"
    FINAL_MODEL = "gemma-2b-it-sum-ko"
    save_and_merge_model(trainer, BASE_MODEL, ADAPTER_MODEL, FINAL_MODEL)
    
    # 추론 예시
    test_doc = "정부가 올해 하반기 우리 경제의 버팀목인 수출 확대를 위해 총력을 기울이기로 했습니다..." # 실제 데이터셋에서 가져와서 테스트 가능
    # result = run_inference("gemma-2b-it-sum-ko", BASE_MODEL, test_doc)
    # print(f"Summary: {result}")
    print("\nScript prepared. To start training, uncomment 'trainer.train()' and the subsequent lines.")
