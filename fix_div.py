with open('src/components/DietGenerator.tsx', 'r') as f:
    content = f.read()

old_block = """          Générer la Diète
        </button>
      </div>

      {success && ("""

new_block = """          Générer la Diète
        </button>
        </div>
      </div>

      {success && ("""

content = content.replace(old_block, new_block)

with open('src/components/DietGenerator.tsx', 'w') as f:
    f.write(content)
