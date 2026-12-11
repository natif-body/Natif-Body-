with open('src/types.ts', 'r') as f:
    content = f.read()

blood_test_types = """
export interface BloodTestMarker {
  name: string;
  value: number | string;
  unit: string;
  minRange?: number | string | null;
  maxRange?: number | string | null;
  status: 'dans la norme' | 'bas' | 'haut' | 'à surveiller' | 'données insuffisantes';
}

export interface SuggestedSupplement {
  name: string;
  reason: string;
}

export interface BloodTest {
  id: string;
  clientId: string;
  date: string;
  markers: BloodTestMarker[];
  synthesis: string[];
  suggestedSupplements: SuggestedSupplement[];
}
"""

if "BloodTestMarker" not in content:
    with open('src/types.ts', 'a') as f:
        f.write(blood_test_types)
    print("Added BloodTest types to src/types.ts")
else:
    print("Types already exist")
