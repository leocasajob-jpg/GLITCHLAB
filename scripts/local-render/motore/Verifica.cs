// Checks the portable Blender WITHOUT running it. Compiled by avvia.ps1 (Windows PowerShell 5.1: keep to C# 5).
// First time: every file is compared (size and CRC-32) with the index of the official ZIP, read from download.blender.org; then its SHA-256 is stored.
// Later: every file is compared with the stored SHA-256, offline. Files that the official ZIP does not have are refused too.
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

public class GlVoce { public string Nome; public long Byte; public uint Crc; public string Sha; }

public static class GlVerifica
{
    static readonly uint[] T = Tabella();
    static uint[] Tabella() { var t = new uint[256]; for (uint i = 0; i < 256; i++) { uint c = i; for (int k = 0; k < 8; k++) c = (c & 1) != 0 ? 0xEDB88320u ^ (c >> 1) : c >> 1; t[i] = c; } return t; }

    static byte[] Pezzo(string url, string host, long da, long a, out long totale)
    {
        var q = (HttpWebRequest)WebRequest.Create(url); q.Timeout = 60000; q.ReadWriteTimeout = 60000; q.UserAgent = "Mozilla/5.0";
        if (da < 0) q.AddRange(da); else q.AddRange(da, a);
        using (var r = (HttpWebResponse)q.GetResponse())
        {
            if (!String.Equals(r.ResponseUri.Host, host, StringComparison.OrdinalIgnoreCase) || r.ResponseUri.Scheme != new Uri(url).Scheme) throw new InvalidDataException("risposta da un altro sito: " + r.ResponseUri.Host);
            string c = r.Headers["Content-Range"]; if (r.StatusCode != HttpStatusCode.PartialContent || c == null) throw new InvalidDataException("il sito non permette di leggere solo l'indice");
            totale = Int64.Parse(c.Substring(c.LastIndexOf('/') + 1)); var m = new MemoryStream(); using (var s = r.GetResponseStream()) s.CopyTo(m);
            string[] e = c.Substring(c.IndexOf(' ') + 1).Split('/')[0].Split('-'); if (m.Length != Int64.Parse(e[1]) - Int64.Parse(e[0]) + 1) throw new InvalidDataException("risposta incompleta"); return m.ToArray();
        }
    }

    /// Index of the official ZIP, without its first folder (which must be `radice`).
    public static GlVoce[] Indice(string url, string radice)
    {
        string host = new Uri(url).Host; long n; byte[] b = Pezzo(url, host, -65557, 0, out n); int p = b.Length - 22;
        while (p >= 0 && !(BitConverter.ToUInt32(b, p) == 0x06054b50u && p + 22 + BitConverter.ToUInt16(b, p + 20) == b.Length)) p--;
        if (p < 0) throw new InvalidDataException("indice non trovato nello ZIP ufficiale");
        int quanti = BitConverter.ToUInt16(b, p + 10); long lungo = BitConverter.ToUInt32(b, p + 12), inizio = BitConverter.ToUInt32(b, p + 16);
        if (quanti == 65535 || inizio == 0xFFFFFFFFL || lungo < 46 || inizio + lungo > n) throw new InvalidDataException("indice dello ZIP ufficiale non valido");
        long n2; b = Pezzo(url, host, inizio, inizio + lungo - 1, out n2); if (n2 != n) throw new InvalidDataException("lo ZIP ufficiale è cambiato durante la lettura");
        var l = new List<GlVoce>(); int visti = 0; p = 0;
        while (p + 46 <= b.Length && BitConverter.ToUInt32(b, p) == 0x02014b50u)
        {
            int nome = BitConverter.ToUInt16(b, p + 28); string f = Encoding.UTF8.GetString(b, p + 46, nome); visti++;
            if (!f.StartsWith(radice + "/", StringComparison.Ordinal) || f.Contains("..") || f.Contains(":") || f.Contains("\\")) throw new InvalidDataException("nome inatteso nello ZIP ufficiale: " + f);
            if (!f.EndsWith("/")) l.Add(new GlVoce { Nome = f.Substring(radice.Length + 1), Crc = BitConverter.ToUInt32(b, p + 16), Byte = BitConverter.ToUInt32(b, p + 24) });
            p += 46 + nome + BitConverter.ToUInt16(b, p + 30) + BitConverter.ToUInt16(b, p + 32);
        }
        if (visti != quanti || l.Count == 0) throw new InvalidDataException("indice dello ZIP ufficiale incompleto"); return l.ToArray();
    }

    static string Pieno(string dir, string nome) { return Path.Combine(dir, nome.Replace('/', Path.DirectorySeparatorChar)); }

    /// Copies only the files of the official index: anything else in the source stays there.
    public static void Copia(string da, string a, GlVoce[] l) { foreach (var v in l) { string s = Pieno(da, v.Nome), d = Pieno(a, v.Nome); if (!File.Exists(s)) continue; Directory.CreateDirectory(Path.GetDirectoryName(d)); File.Copy(s, d, true); } }

    /// Names of wrong, missing or extra files; empty = good. Without stored SHA-256 it compares size and CRC-32 and fills the SHA-256 in.
    public static string[] Controlla(string dir, GlVoce[] l)
    {
        var male = new List<string>(); var noti = new Dictionary<string, bool>(StringComparer.OrdinalIgnoreCase); foreach (var v in l) noti[v.Nome] = true; int taglio = dir.TrimEnd('\\', '/').Length + 1;
        foreach (string f in Directory.GetFiles(dir, "*", SearchOption.AllDirectories))
        {
            string n = f.Substring(taglio).Replace('\\', '/'); if (noti.ContainsKey(n)) continue;
            if (n.EndsWith(".pyc", StringComparison.OrdinalIgnoreCase) && n.Contains("__pycache__/")) { File.SetAttributes(f, FileAttributes.Normal); File.Delete(f); } // written by Blender itself, made again when needed
            else male.Add(n + " (in più)");
        }
        Parallel.ForEach(l, v =>
        {
            string f = Pieno(dir, v.Nome); bool buono = false;
            if (File.Exists(f)) using (var s = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.Read, 1 << 20)) using (var h = SHA256.Create())
            {
                uint c = 0xFFFFFFFFu; long tot = 0; var b = new byte[1 << 20]; int k;
                while ((k = s.Read(b, 0, b.Length)) > 0) { h.TransformBlock(b, 0, k, null, 0); tot += k; if (v.Sha == null) for (int i = 0; i < k; i++) c = T[(c ^ b[i]) & 255] ^ (c >> 8); }
                h.TransformFinalBlock(b, 0, 0); string sha = BitConverter.ToString(h.Hash).Replace("-", "").ToLowerInvariant();
                if (v.Sha == null) { buono = tot == v.Byte && (c ^ 0xFFFFFFFFu) == v.Crc; if (buono) v.Sha = sha; } else buono = sha == v.Sha;
            }
            if (!buono) lock (male) male.Add(v.Nome);
        });
        return male.ToArray();
    }

    public static void Scrivi(string file, GlVoce[] l) { var t = new StringBuilder(); foreach (var v in l) t.Append(v.Sha).Append("  ").Append(v.Nome).Append('\n'); File.WriteAllText(file + ".tmp", t + "fine " + l.Length + "\n"); if (File.Exists(file)) File.Delete(file); File.Move(file + ".tmp", file); }

    /// The stored list, or null if it is missing or damaged: then the check against the official site is done again.
    public static GlVoce[] Leggi(string file)
    {
        if (!File.Exists(file)) return null; string[] r = File.ReadAllLines(file); if (r.Length < 2 || r[r.Length - 1] != "fine " + (r.Length - 1)) return null; var l = new List<GlVoce>();
        for (int i = 0; i < r.Length - 1; i++) { if (r[i].Length < 67 || r[i].Substring(64, 2) != "  ") return null; l.Add(new GlVoce { Sha = r[i].Substring(0, 64), Nome = r[i].Substring(66) }); } return l.ToArray();
    }
}
