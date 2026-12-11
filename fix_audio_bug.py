import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

old_process = """  const processAudio = async (blob: Blob) => {
    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Audio = reader.result as string;
        
        const res = await fetch('/api/estimate-meal-audio', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            audioBase64: base64Audio,
            mimeType: blob.type
          }),
        });

        if (!res.ok) {
          throw new Error('Erreur lors de l\\'analyse audio');
        }

        const data = await res.json();
        if (data.kcal !== undefined) {
          setEstimatedKcal(data.kcal);
        }
        if (data.transcript) {
          setTranscript(data.transcript);
          setTimeout(() => setTranscript(null), 15000);
        }
      };
      reader.readAsDataURL(blob);
    } catch (error) {
      console.error('Erreur traitement audio:', error);
      alert('Une erreur est survenue lors de l\\'estimation.');
    } finally {
      setIsAnalyzing(false);
    }
  };"""

new_process = """  const processAudio = async (blob: Blob) => {
    setIsAnalyzing(true);
    try {
      const base64Audio = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      
      const res = await fetch('/api/estimate-meal-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          audioBase64: base64Audio,
          mimeType: blob.type
        }),
      });

      if (!res.ok) {
        throw new Error('Erreur API (Code ' + res.status + ')');
      }

      const data = await res.json();
      if (data.kcal !== undefined) {
        setEstimatedKcal(data.kcal);
      }
      if (data.transcript) {
        setTranscript(data.transcript);
        setTimeout(() => setTranscript(null), 15000);
      }
    } catch (error) {
      console.error('Erreur traitement audio:', error);
      alert('Une erreur est survenue lors de l\\'estimation. Veuillez réessayer.');
    } finally {
      setIsAnalyzing(false);
    }
  };"""

content = content.replace(old_process, new_process)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Fixed processAudio promise chain.")
