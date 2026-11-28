# Recolour the Jellyfin logo: its purple -> blue gradient becomes purple -> red (theme red #c8202f).
# Each pixel is split into "white" + "gradient colour at its position"; only the gradient part is swapped,
# so the white ring, soft edges and transparency stay exactly as drawn.
param([string]$In, [string]$Out)
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class Recolor {
    public static string Run(string inPath, string outPath) {
        var src = new Bitmap(inPath);
        var bmp = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb);
        using (var g = Graphics.FromImage(bmp)) g.DrawImage(src, 0, 0, src.Width, src.Height);
        src.Dispose();
        var r = new Rectangle(0, 0, bmp.Width, bmp.Height);
        var d = bmp.LockBits(r, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        int n = d.Stride * d.Height; var px = new byte[n]; Marshal.Copy(d.Scan0, px, 0, n);
        double[] P = {0xAA, 0x5C, 0xC3}, B = {0x00, 0xA4, 0xDC}, R = {0xC8, 0x20, 0x2F};
        // 1. Fit t = a*x + b*y + c (0 = purple, 1 = blue) from solid gradient pixels.
        double sxx=0,sxy=0,sx=0,syy=0,sy=0,s1=0,stx=0,sty=0,st=0; var pb = new double[3]; double pbl=0;
        for (int k=0;k<3;k++){ pb[k]=B[k]-P[k]; pbl+=pb[k]*pb[k]; }
        for (int y=0;y<bmp.Height;y++) for (int x=0;x<bmp.Width;x++) {
            int i=y*d.Stride+x*4; if (px[i+3]<255) continue;
            double rr=px[i+2],gg=px[i+1],bb=px[i];
            if (Math.Min(rr,Math.Min(gg,bb))>215) continue; // white
            double t=((rr-P[0])*pb[0]+(gg-P[1])*pb[1]+(bb-P[2])*pb[2])/pbl;
            double ex=0; double[] c={rr,gg,bb}; for(int k=0;k<3;k++){ double e=c[k]-(P[k]+t*pb[k]); ex+=e*e; }
            if (ex>300) continue; // not on the gradient line (anti-aliased with white)
            sxx+=x*x; sxy+=x*y; sx+=x; syy+=y*y; sy+=y; s1+=1; stx+=t*x; sty+=t*y; st+=t;
        }
        // Solve the 3x3 normal equations.
        double[,] M = {{sxx,sxy,sx},{sxy,syy,sy},{sx,sy,s1}}; double[] v = {stx,sty,st};
        for (int c0=0;c0<3;c0++){ for (int r0=c0+1;r0<3;r0++){ double f=M[r0,c0]/M[c0,c0]; for(int k=c0;k<3;k++) M[r0,k]-=f*M[c0,k]; v[r0]-=f*v[c0]; } }
        double[] sol=new double[3]; for (int r0=2;r0>=0;r0--){ double s=v[r0]; for(int k=r0+1;k<3;k++) s-=M[r0,k]*sol[k]; sol[r0]=s/M[r0,r0]; }
        // 2. Swap the gradient part of every pixel.
        for (int y=0;y<bmp.Height;y++) for (int x=0;x<bmp.Width;x++) {
            int i=y*d.Stride+x*4; if (px[i+3]==0) continue;
            double t=Math.Max(0,Math.Min(1,sol[0]*x+sol[1]*y+sol[2]));
            double[] c={px[i+2],px[i+1],px[i]}; double w=0;
            for (int k=0;k<3;k++){ double gk=P[k]+t*pb[k]; w+= (255-gk)>1 ? (c[k]-gk)/(255-gk) : 0; }
            w=Math.Max(0,Math.Min(1,w/3));
            for (int k=0;k<3;k++){ double nk=P[k]+t*(R[k]-P[k]); double o=w*255+(1-w)*nk; px[i+2-k]=(byte)Math.Round(Math.Max(0,Math.Min(255,o))); }
        }
        Marshal.Copy(px, 0, d.Scan0, n); bmp.UnlockBits(d); bmp.Save(outPath, ImageFormat.Png); bmp.Dispose();
        return string.Format("t = {0:F5}x + {1:F5}y + {2:F3}, from {3} pixels", sol[0], sol[1], sol[2], s1);
    }
}
'@
[Recolor]::Run($In, $Out)
