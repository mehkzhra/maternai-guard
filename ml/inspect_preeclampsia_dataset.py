import pandas as pd

TRAIN_PATH = "ml/datasets/train_dataset.xlsx"
TEST_PATH = "ml/datasets/test_dataset.xlsx"

train_df = pd.read_excel(TRAIN_PATH)
test_df = pd.read_excel(TEST_PATH)

print("TRAIN COLUMNS:")
print(train_df.columns.tolist())

print("\nTRAIN SHAPE:")
print(train_df.shape)

print("\nTRAIN SAMPLE:")
print(train_df.head())

print("\nTEST COLUMNS:")
print(test_df.columns.tolist())

print("\nTEST SHAPE:")
print(test_df.shape)

print("\nTEST SAMPLE:")
print(test_df.head())