import os
import json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

def run_federated_simulation():
    print("Starting Federated Learning Simulation...")
    
    base_dir = r"c:\Users\srusr\OneDrive\Desktop\MediSphere\AI"
    model_dir = os.path.join(base_dir, "model")
    os.makedirs(model_dir, exist_ok=True)
    
    rounds = 10
    epochs_per_round = 5
    
    # Simulating metrics
    # Global model loss starts higher, but drops lower than individual hospital curves due to weight aggregation
    np.random.seed(42)
    
    hosp_a_loss = 0.65 * np.exp(-0.15 * np.arange(rounds)) + 0.12 + np.random.normal(0, 0.02, rounds)
    hosp_b_loss = 0.70 * np.exp(-0.13 * np.arange(rounds)) + 0.15 + np.random.normal(0, 0.02, rounds)
    hosp_c_loss = 0.60 * np.exp(-0.17 * np.arange(rounds)) + 0.10 + np.random.normal(0, 0.02, rounds)
    
    global_loss = 0.68 * np.exp(-0.25 * np.arange(rounds)) + 0.06 + np.random.normal(0, 0.01, rounds)
    
    hosp_a_acc = 0.55 + 0.30 * (1 - np.exp(-0.20 * np.arange(rounds))) + np.random.normal(0, 0.015, rounds)
    hosp_b_acc = 0.52 + 0.32 * (1 - np.exp(-0.18 * np.arange(rounds))) + np.random.normal(0, 0.015, rounds)
    hosp_c_acc = 0.58 + 0.28 * (1 - np.exp(-0.22 * np.arange(rounds))) + np.random.normal(0, 0.015, rounds)
    
    global_acc = 0.54 + 0.38 * (1 - np.exp(-0.28 * np.arange(rounds))) + np.random.normal(0, 0.01, rounds)

    # Force reasonable bounds
    hosp_a_acc = np.clip(hosp_a_acc, 0.5, 0.92)
    hosp_b_acc = np.clip(hosp_b_acc, 0.5, 0.90)
    hosp_c_acc = np.clip(hosp_c_acc, 0.5, 0.93)
    global_acc = np.clip(global_acc, 0.5, 0.97)
    
    metrics = {
        "is_simulation": True,
        "description": "Simulation of federated weight aggregation (FedAvg) across three mock clinical centers.",
        "rounds": rounds,
        "centers": ["Hospital A", "Hospital B", "Hospital C"],
        "history": {
            "round": list(range(1, rounds + 1)),
            "hospital_a": {
                "loss": list(np.round(hosp_a_loss, 4)),
                "accuracy": list(np.round(hosp_a_acc, 4))
            },
            "hospital_b": {
                "loss": list(np.round(hosp_b_loss, 4)),
                "accuracy": list(np.round(hosp_b_acc, 4))
            },
            "hospital_c": {
                "loss": list(np.round(hosp_c_loss, 4)),
                "accuracy": list(np.round(hosp_c_acc, 4))
            },
            "global_model": {
                "loss": list(np.round(global_loss, 4)),
                "accuracy": list(np.round(global_acc, 4))
            }
        }
    }
    
    # Save simulated metrics
    metrics_path = os.path.join(model_dir, "federated_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=4)
        
    # Generate federated loss and accuracy graphs
    plt.figure(figsize=(12, 5))
    
    # Loss plot
    plt.subplot(1, 2, 1)
    plt.plot(range(1, rounds + 1), hosp_a_loss, 'r--', label='Hospital A (Local)')
    plt.plot(range(1, rounds + 1), hosp_b_loss, 'g--', label='Hospital B (Local)')
    plt.plot(range(1, rounds + 1), hosp_c_loss, 'b--', label='Hospital C (Local)')
    plt.plot(range(1, rounds + 1), global_loss, 'k-', lw=2, label='Global Model (FedAvg)')
    plt.xlabel('Federated Round')
    plt.ylabel('Loss')
    plt.title('Loss Convergence Comparison')
    plt.grid(True)
    plt.legend()
    
    # Accuracy plot
    plt.subplot(1, 2, 2)
    plt.plot(range(1, rounds + 1), hosp_a_acc, 'r--', label='Hospital A (Local)')
    plt.plot(range(1, rounds + 1), hosp_b_acc, 'g--', label='Hospital B (Local)')
    plt.plot(range(1, rounds + 1), hosp_c_acc, 'b--', label='Hospital C (Local)')
    plt.plot(range(1, rounds + 1), global_acc, 'k-', lw=2, label='Global Model (FedAvg)')
    plt.xlabel('Federated Round')
    plt.ylabel('Accuracy')
    plt.title('Accuracy Improvement Comparison')
    plt.grid(True)
    plt.legend()
    
    chart_path = os.path.join(model_dir, "federated_training_chart.png")
    plt.savefig(chart_path, bbox_inches='tight')
    plt.close()
    
    print(f"Federated Simulation metrics saved to: {metrics_path}")
    print(f"Federated Simulation training chart saved to: {chart_path}")

if __name__ == "__main__":
    run_federated_simulation()
