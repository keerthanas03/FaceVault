# FaceVault Backend / Supabase Setup

```sql
CREATE TABLE branches (
    id bigserial PRIMARY KEY,
    name text UNIQUE NOT NULL
);

CREATE TABLE employees (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name text NOT NULL,
    email text UNIQUE NOT NULL,
    role text NOT NULL,
    branch text NOT NULL,
    created_at timestamp DEFAULT now()
);

INSERT INTO branches (name) VALUES
  ('Ariyalur'),
  ('Chengalpattu'),
  ('Chennai'),
  ('Coimbatore'),
  ('Cuddalore'),
  ('Dharmapuri'),
  ('Dindigul'),
  ('Erode'),
  ('Kallakurichi'),
  ('Kanchipuram'),
  ('Kanniyakumari'),
  ('Karur'),
  ('Krishnagiri'),
  ('Madurai'),
  ('Mayiladuthurai'),
  ('Nagapattinam'),
  ('Namakkal'),
  ('Nilgiris'),
  ('Perambalur'),
  ('Pudukkottai'),
  ('Ramanathapuram'),
  ('Ranipet'),
  ('Salem'),
  ('Sivagangai'),
  ('Tenkasi'),
  ('Thanjavur'),
  ('Theni'),
  ('Thoothukudi'),
  ('Tiruchirappalli'),
  ('Tirunelveli'),
  ('Tirupathur'),
  ('Tiruppur'),
  ('Tiruvallur'),
  ('Tiruvannamalai'),
  ('Tiruvarur'),
  ('Vellore'),
  ('Viluppuram'),
  ('Virudhunagar');
```
