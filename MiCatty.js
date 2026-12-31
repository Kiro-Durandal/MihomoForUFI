//<script>
// MiCatty • UFI-Tools. Import this file once. No writes to custom_head.
(async () => {
  'use strict';
  const module = {exports:{}};
  !function(i){"use strict";var v=function(r){var t,n=new Float64Array(16);if(r)for(t=0;t<r.length;t++)n[t]=r[t];return n},h=function(){throw new Error("no PRNG")},o=new Uint8Array(16),n=new Uint8Array(32);n[0]=9;var s=v(),u=v([1]),p=v([56129,1]),c=v([30883,4953,19914,30187,55467,16705,2637,112,59544,30585,16505,36039,65139,11119,27886,20995]),y=v([61785,9906,39828,60374,45398,33411,5274,224,53552,61171,33010,6542,64743,22239,55772,9222]),e=v([54554,36645,11616,51542,42930,38181,51040,26924,56412,64982,57905,49316,21502,52590,14035,8553]),a=v([26200,26214,26214,26214,26214,26214,26214,26214,26214,26214,26214,26214,26214,26214,26214,26214]),l=v([41136,18958,6951,50414,58488,44335,6150,12099,55207,15867,153,11085,57099,20417,9344,11139]);function f(r,t,n,e){r[t]=n>>24&255,r[t+1]=n>>16&255,r[t+2]=n>>8&255,r[t+3]=255&n,r[t+4]=e>>24&255,r[t+5]=e>>16&255,r[t+6]=e>>8&255,r[t+7]=255&e}function w(r,t,n,e,o){var i,h=0;for(i=0;i<o;i++)h|=r[t+i]^n[e+i];return(1&h-1>>>8)-1}function b(r,t,n,e){return w(r,t,n,e,16)}function g(r,t,n,e){return w(r,t,n,e,32)}function A(r,t,n,e){!function(r,t,n,e){for(var o,i=255&e[0]|(255&e[1])<<8|(255&e[2])<<16|(255&e[3])<<24,h=255&n[0]|(255&n[1])<<8|(255&n[2])<<16|(255&n[3])<<24,a=255&n[4]|(255&n[5])<<8|(255&n[6])<<16|(255&n[7])<<24,f=255&n[8]|(255&n[9])<<8|(255&n[10])<<16|(255&n[11])<<24,s=255&n[12]|(255&n[13])<<8|(255&n[14])<<16|(255&n[15])<<24,u=255&e[4]|(255&e[5])<<8|(255&e[6])<<16|(255&e[7])<<24,c=255&t[0]|(255&t[1])<<8|(255&t[2])<<16|(255&t[3])<<24,y=255&t[4]|(255&t[5])<<8|(255&t[6])<<16|(255&t[7])<<24,l=255&t[8]|(255&t[9])<<8|(255&t[10])<<16|(255&t[11])<<24,w=255&t[12]|(255&t[13])<<8|(255&t[14])<<16|(255&t[15])<<24,v=255&e[8]|(255&e[9])<<8|(255&e[10])<<16|(255&e[11])<<24,p=255&n[16]|(255&n[17])<<8|(255&n[18])<<16|(255&n[19])<<24,b=255&n[20]|(255&n[21])<<8|(255&n[22])<<16|(255&n[23])<<24,g=255&n[24]|(255&n[25])<<8|(255&n[26])<<16|(255&n[27])<<24,A=255&n[28]|(255&n[29])<<8|(255&n[30])<<16|(255&n[31])<<24,_=255&e[12]|(255&e[13])<<8|(255&e[14])<<16|(255&e[15])<<24,U=i,d=h,E=a,x=f,M=s,m=u,B=c,S=y,k=l,K=w,Y=v,L=p,T=b,z=g,R=A,P=_,N=0;N<20;N+=2)U^=(o=(T^=(o=(k^=(o=(M^=(o=U+T|0)<<7|o>>>25)+U|0)<<9|o>>>23)+M|0)<<13|o>>>19)+k|0)<<18|o>>>14,m^=(o=(d^=(o=(z^=(o=(K^=(o=m+d|0)<<7|o>>>25)+m|0)<<9|o>>>23)+K|0)<<13|o>>>19)+z|0)<<18|o>>>14,Y^=(o=(B^=(o=(E^=(o=(R^=(o=Y+B|0)<<7|o>>>25)+Y|0)<<9|o>>>23)+R|0)<<13|o>>>19)+E|0)<<18|o>>>14,P^=(o=(L^=(o=(S^=(o=(x^=(o=P+L|0)<<7|o>>>25)+P|0)<<9|o>>>23)+x|0)<<13|o>>>19)+S|0)<<18|o>>>14,U^=(o=(x^=(o=(E^=(o=(d^=(o=U+x|0)<<7|o>>>25)+U|0)<<9|o>>>23)+d|0)<<13|o>>>19)+E|0)<<18|o>>>14,m^=(o=(M^=(o=(S^=(o=(B^=(o=m+M|0)<<7|o>>>25)+m|0)<<9|o>>>23)+B|0)<<13|o>>>19)+S|0)<<18|o>>>14,Y^=(o=(K^=(o=(k^=(o=(L^=(o=Y+K|0)<<7|o>>>25)+Y|0)<<9|o>>>23)+L|0)<<13|o>>>19)+k|0)<<18|o>>>14,P^=(o=(R^=(o=(z^=(o=(T^=(o=P+R|0)<<7|o>>>25)+P|0)<<9|o>>>23)+T|0)<<13|o>>>19)+z|0)<<18|o>>>14;U=U+i|0,d=d+h|0,E=E+a|0,x=x+f|0,M=M+s|0,m=m+u|0,B=B+c|0,S=S+y|0,k=k+l|0,K=K+w|0,Y=Y+v|0,L=L+p|0,T=T+b|0,z=z+g|0,R=R+A|0,P=P+_|0,r[0]=U>>>0&255,r[1]=U>>>8&255,r[2]=U>>>16&255,r[3]=U>>>24&255,r[4]=d>>>0&255,r[5]=d>>>8&255,r[6]=d>>>16&255,r[7]=d>>>24&255,r[8]=E>>>0&255,r[9]=E>>>8&255,r[10]=E>>>16&255,r[11]=E>>>24&255,r[12]=x>>>0&255,r[13]=x>>>8&255,r[14]=x>>>16&255,r[15]=x>>>24&255,r[16]=M>>>0&255,r[17]=M>>>8&255,r[18]=M>>>16&255,r[19]=M>>>24&255,r[20]=m>>>0&255,r[21]=m>>>8&255,r[22]=m>>>16&255,r[23]=m>>>24&255,r[24]=B>>>0&255,r[25]=B>>>8&255,r[26]=B>>>16&255,r[27]=B>>>24&255,r[28]=S>>>0&255,r[29]=S>>>8&255,r[30]=S>>>16&255,r[31]=S>>>24&255,r[32]=k>>>0&255,r[33]=k>>>8&255,r[34]=k>>>16&255,r[35]=k>>>24&255,r[36]=K>>>0&255,r[37]=K>>>8&255,r[38]=K>>>16&255,r[39]=K>>>24&255,r[40]=Y>>>0&255,r[41]=Y>>>8&255,r[42]=Y>>>16&255,r[43]=Y>>>24&255,r[44]=L>>>0&255,r[45]=L>>>8&255,r[46]=L>>>16&255,r[47]=L>>>24&255,r[48]=T>>>0&255,r[49]=T>>>8&255,r[50]=T>>>16&255,r[51]=T>>>24&255,r[52]=z>>>0&255,r[53]=z>>>8&255,r[54]=z>>>16&255,r[55]=z>>>24&255,r[56]=R>>>0&255,r[57]=R>>>8&255,r[58]=R>>>16&255,r[59]=R>>>24&255,r[60]=P>>>0&255,r[61]=P>>>8&255,r[62]=P>>>16&255,r[63]=P>>>24&255}(r,t,n,e)}function _(r,t,n,e){!function(r,t,n,e){for(var o,i=255&e[0]|(255&e[1])<<8|(255&e[2])<<16|(255&e[3])<<24,h=255&n[0]|(255&n[1])<<8|(255&n[2])<<16|(255&n[3])<<24,a=255&n[4]|(255&n[5])<<8|(255&n[6])<<16|(255&n[7])<<24,f=255&n[8]|(255&n[9])<<8|(255&n[10])<<16|(255&n[11])<<24,s=255&n[12]|(255&n[13])<<8|(255&n[14])<<16|(255&n[15])<<24,u=255&e[4]|(255&e[5])<<8|(255&e[6])<<16|(255&e[7])<<24,c=255&t[0]|(255&t[1])<<8|(255&t[2])<<16|(255&t[3])<<24,y=255&t[4]|(255&t[5])<<8|(255&t[6])<<16|(255&t[7])<<24,l=255&t[8]|(255&t[9])<<8|(255&t[10])<<16|(255&t[11])<<24,w=255&t[12]|(255&t[13])<<8|(255&t[14])<<16|(255&t[15])<<24,v=255&e[8]|(255&e[9])<<8|(255&e[10])<<16|(255&e[11])<<24,p=255&n[16]|(255&n[17])<<8|(255&n[18])<<16|(255&n[19])<<24,b=255&n[20]|(255&n[21])<<8|(255&n[22])<<16|(255&n[23])<<24,g=255&n[24]|(255&n[25])<<8|(255&n[26])<<16|(255&n[27])<<24,A=255&n[28]|(255&n[29])<<8|(255&n[30])<<16|(255&n[31])<<24,_=255&e[12]|(255&e[13])<<8|(255&e[14])<<16|(255&e[15])<<24,U=0;U<20;U+=2)i^=(o=(b^=(o=(l^=(o=(s^=(o=i+b|0)<<7|o>>>25)+i|0)<<9|o>>>23)+s|0)<<13|o>>>19)+l|0)<<18|o>>>14,u^=(o=(h^=(o=(g^=(o=(w^=(o=u+h|0)<<7|o>>>25)+u|0)<<9|o>>>23)+w|0)<<13|o>>>19)+g|0)<<18|o>>>14,v^=(o=(c^=(o=(a^=(o=(A^=(o=v+c|0)<<7|o>>>25)+v|0)<<9|o>>>23)+A|0)<<13|o>>>19)+a|0)<<18|o>>>14,_^=(o=(p^=(o=(y^=(o=(f^=(o=_+p|0)<<7|o>>>25)+_|0)<<9|o>>>23)+f|0)<<13|o>>>19)+y|0)<<18|o>>>14,i^=(o=(f^=(o=(a^=(o=(h^=(o=i+f|0)<<7|o>>>25)+i|0)<<9|o>>>23)+h|0)<<13|o>>>19)+a|0)<<18|o>>>14,u^=(o=(s^=(o=(y^=(o=(c^=(o=u+s|0)<<7|o>>>25)+u|0)<<9|o>>>23)+c|0)<<13|o>>>19)+y|0)<<18|o>>>14,v^=(o=(w^=(o=(l^=(o=(p^=(o=v+w|0)<<7|o>>>25)+v|0)<<9|o>>>23)+p|0)<<13|o>>>19)+l|0)<<18|o>>>14,_^=(o=(A^=(o=(g^=(o=(b^=(o=_+A|0)<<7|o>>>25)+_|0)<<9|o>>>23)+b|0)<<13|o>>>19)+g|0)<<18|o>>>14;r[0]=i>>>0&255,r[1]=i>>>8&255,r[2]=i>>>16&255,r[3]=i>>>24&255,r[4]=u>>>0&255,r[5]=u>>>8&255,r[6]=u>>>16&255,r[7]=u>>>24&255,r[8]=v>>>0&255,r[9]=v>>>8&255,r[10]=v>>>16&255,r[11]=v>>>24&255,r[12]=_>>>0&255,r[13]=_>>>8&255,r[14]=_>>>16&255,r[15]=_>>>24&255,r[16]=c>>>0&255,r[17]=c>>>8&255,r[18]=c>>>16&255,r[19]=c>>>24&255,r[20]=y>>>0&255,r[21]=y>>>8&255,r[22]=y>>>16&255,r[23]=y>>>24&255,r[24]=l>>>0&255,r[25]=l>>>8&255,r[26]=l>>>16&255,r[27]=l>>>24&255,r[28]=w>>>0&255,r[29]=w>>>8&255,r[30]=w>>>16&255,r[31]=w>>>24&255}(r,t,n,e)}var U=new Uint8Array([101,120,112,97,110,100,32,51,50,45,98,121,116,101,32,107]);function d(r,t,n,e,o,i,h){var a,f,s=new Uint8Array(16),u=new Uint8Array(64);for(f=0;f<16;f++)s[f]=0;for(f=0;f<8;f++)s[f]=i[f];for(;64<=o;){for(A(u,s,h,U),f=0;f<64;f++)r[t+f]=n[e+f]^u[f];for(a=1,f=8;f<16;f++)a=a+(255&s[f])|0,s[f]=255&a,a>>>=8;o-=64,t+=64,e+=64}if(0<o)for(A(u,s,h,U),f=0;f<o;f++)r[t+f]=n[e+f]^u[f];return 0}function E(r,t,n,e,o){var i,h,a=new Uint8Array(16),f=new Uint8Array(64);for(h=0;h<16;h++)a[h]=0;for(h=0;h<8;h++)a[h]=e[h];for(;64<=n;){for(A(f,a,o,U),h=0;h<64;h++)r[t+h]=f[h];for(i=1,h=8;h<16;h++)i=i+(255&a[h])|0,a[h]=255&i,i>>>=8;n-=64,t+=64}if(0<n)for(A(f,a,o,U),h=0;h<n;h++)r[t+h]=f[h];return 0}function x(r,t,n,e,o){var i=new Uint8Array(32);_(i,e,o,U);for(var h=new Uint8Array(8),a=0;a<8;a++)h[a]=e[a+16];return E(r,t,n,h,i)}function M(r,t,n,e,o,i,h){var a=new Uint8Array(32);_(a,i,h,U);for(var f=new Uint8Array(8),s=0;s<8;s++)f[s]=i[s+16];return d(r,t,n,e,o,f,a)}var m=function(r){var t,n,e,o,i,h,a,f;this.buffer=new Uint8Array(16),this.r=new Uint16Array(10),this.h=new Uint16Array(10),this.pad=new Uint16Array(8),this.leftover=0,t=255&r[this.fin=0]|(255&r[1])<<8,this.r[0]=8191&t,n=255&r[2]|(255&r[3])<<8,this.r[1]=8191&(t>>>13|n<<3),e=255&r[4]|(255&r[5])<<8,this.r[2]=7939&(n>>>10|e<<6),o=255&r[6]|(255&r[7])<<8,this.r[3]=8191&(e>>>7|o<<9),i=255&r[8]|(255&r[9])<<8,this.r[4]=255&(o>>>4|i<<12),this.r[5]=i>>>1&8190,h=255&r[10]|(255&r[11])<<8,this.r[6]=8191&(i>>>14|h<<2),a=255&r[12]|(255&r[13])<<8,this.r[7]=8065&(h>>>11|a<<5),f=255&r[14]|(255&r[15])<<8,this.r[8]=8191&(a>>>8|f<<8),this.r[9]=f>>>5&127,this.pad[0]=255&r[16]|(255&r[17])<<8,this.pad[1]=255&r[18]|(255&r[19])<<8,this.pad[2]=255&r[20]|(255&r[21])<<8,this.pad[3]=255&r[22]|(255&r[23])<<8,this.pad[4]=255&r[24]|(255&r[25])<<8,this.pad[5]=255&r[26]|(255&r[27])<<8,this.pad[6]=255&r[28]|(255&r[29])<<8,this.pad[7]=255&r[30]|(255&r[31])<<8};function B(r,t,n,e,o,i){var h=new m(i);return h.update(n,e,o),h.finish(r,t),0}function S(r,t,n,e,o,i){var h=new Uint8Array(16);return B(h,0,n,e,o,i),b(r,t,h,0)}function k(r,t,n,e,o){var i;if(n<32)return-1;for(M(r,0,t,0,n,e,o),B(r,16,r,32,n-32,r),i=0;i<16;i++)r[i]=0;return 0}function K(r,t,n,e,o){var i,h=new Uint8Array(32);if(n<32)return-1;if(x(h,0,32,e,o),0!==S(t,16,t,32,n-32,h))return-1;for(M(r,0,t,0,n,e,o),i=0;i<32;i++)r[i]=0;return 0}function Y(r,t){var n;for(n=0;n<16;n++)r[n]=0|t[n]}function L(r){var t,n,e=1;for(t=0;t<16;t++)n=r[t]+e+65535,e=Math.floor(n/65536),r[t]=n-65536*e;r[0]+=e-1+37*(e-1)}function T(r,t,n){for(var e,o=~(n-1),i=0;i<16;i++)e=o&(r[i]^t[i]),r[i]^=e,t[i]^=e}function z(r,t){var n,e,o,i=v(),h=v();for(n=0;n<16;n++)h[n]=t[n];for(L(h),L(h),L(h),e=0;e<2;e++){for(i[0]=h[0]-65517,n=1;n<15;n++)i[n]=h[n]-65535-(i[n-1]>>16&1),i[n-1]&=65535;i[15]=h[15]-32767-(i[14]>>16&1),o=i[15]>>16&1,i[14]&=65535,T(h,i,1-o)}for(n=0;n<16;n++)r[2*n]=255&h[n],r[2*n+1]=h[n]>>8}function R(r,t){var n=new Uint8Array(32),e=new Uint8Array(32);return z(n,r),z(e,t),g(n,0,e,0)}function P(r){var t=new Uint8Array(32);return z(t,r),1&t[0]}function N(r,t){var n;for(n=0;n<16;n++)r[n]=t[2*n]+(t[2*n+1]<<8);r[15]&=32767}function O(r,t,n){for(var e=0;e<16;e++)r[e]=t[e]+n[e]}function C(r,t,n){for(var e=0;e<16;e++)r[e]=t[e]-n[e]}function F(r,t,n){var e,o,i=0,h=0,a=0,f=0,s=0,u=0,c=0,y=0,l=0,w=0,v=0,p=0,b=0,g=0,A=0,_=0,U=0,d=0,E=0,x=0,M=0,m=0,B=0,S=0,k=0,K=0,Y=0,L=0,T=0,z=0,R=0,P=n[0],N=n[1],O=n[2],C=n[3],F=n[4],I=n[5],Z=n[6],G=n[7],q=n[8],D=n[9],V=n[10],X=n[11],j=n[12],H=n[13],J=n[14],Q=n[15];i+=(e=t[0])*P,h+=e*N,a+=e*O,f+=e*C,s+=e*F,u+=e*I,c+=e*Z,y+=e*G,l+=e*q,w+=e*D,v+=e*V,p+=e*X,b+=e*j,g+=e*H,A+=e*J,_+=e*Q,h+=(e=t[1])*P,a+=e*N,f+=e*O,s+=e*C,u+=e*F,c+=e*I,y+=e*Z,l+=e*G,w+=e*q,v+=e*D,p+=e*V,b+=e*X,g+=e*j,A+=e*H,_+=e*J,U+=e*Q,a+=(e=t[2])*P,f+=e*N,s+=e*O,u+=e*C,c+=e*F,y+=e*I,l+=e*Z,w+=e*G,v+=e*q,p+=e*D,b+=e*V,g+=e*X,A+=e*j,_+=e*H,U+=e*J,d+=e*Q,f+=(e=t[3])*P,s+=e*N,u+=e*O,c+=e*C,y+=e*F,l+=e*I,w+=e*Z,v+=e*G,p+=e*q,b+=e*D,g+=e*V,A+=e*X,_+=e*j,U+=e*H,d+=e*J,E+=e*Q,s+=(e=t[4])*P,u+=e*N,c+=e*O,y+=e*C,l+=e*F,w+=e*I,v+=e*Z,p+=e*G,b+=e*q,g+=e*D,A+=e*V,_+=e*X,U+=e*j,d+=e*H,E+=e*J,x+=e*Q,u+=(e=t[5])*P,c+=e*N,y+=e*O,l+=e*C,w+=e*F,v+=e*I,p+=e*Z,b+=e*G,g+=e*q,A+=e*D,_+=e*V,U+=e*X,d+=e*j,E+=e*H,x+=e*J,M+=e*Q,c+=(e=t[6])*P,y+=e*N,l+=e*O,w+=e*C,v+=e*F,p+=e*I,b+=e*Z,g+=e*G,A+=e*q,_+=e*D,U+=e*V,d+=e*X,E+=e*j,x+=e*H,M+=e*J,m+=e*Q,y+=(e=t[7])*P,l+=e*N,w+=e*O,v+=e*C,p+=e*F,b+=e*I,g+=e*Z,A+=e*G,_+=e*q,U+=e*D,d+=e*V,E+=e*X,x+=e*j,M+=e*H,m+=e*J,B+=e*Q,l+=(e=t[8])*P,w+=e*N,v+=e*O,p+=e*C,b+=e*F,g+=e*I,A+=e*Z,_+=e*G,U+=e*q,d+=e*D,E+=e*V,x+=e*X,M+=e*j,m+=e*H,B+=e*J,S+=e*Q,w+=(e=t[9])*P,v+=e*N,p+=e*O,b+=e*C,g+=e*F,A+=e*I,_+=e*Z,U+=e*G,d+=e*q,E+=e*D,x+=e*V,M+=e*X,m+=e*j,B+=e*H,S+=e*J,k+=e*Q,v+=(e=t[10])*P,p+=e*N,b+=e*O,g+=e*C,A+=e*F,_+=e*I,U+=e*Z,d+=e*G,E+=e*q,x+=e*D,M+=e*V,m+=e*X,B+=e*j,S+=e*H,k+=e*J,K+=e*Q,p+=(e=t[11])*P,b+=e*N,g+=e*O,A+=e*C,_+=e*F,U+=e*I,d+=e*Z,E+=e*G,x+=e*q,M+=e*D,m+=e*V,B+=e*X,S+=e*j,k+=e*H,K+=e*J,Y+=e*Q,b+=(e=t[12])*P,g+=e*N,A+=e*O,_+=e*C,U+=e*F,d+=e*I,E+=e*Z,x+=e*G,M+=e*q,m+=e*D,B+=e*V,S+=e*X,k+=e*j,K+=e*H,Y+=e*J,L+=e*Q,g+=(e=t[13])*P,A+=e*N,_+=e*O,U+=e*C,d+=e*F,E+=e*I,x+=e*Z,M+=e*G,m+=e*q,B+=e*D,S+=e*V,k+=e*X,K+=e*j,Y+=e*H,L+=e*J,T+=e*Q,A+=(e=t[14])*P,_+=e*N,U+=e*O,d+=e*C,E+=e*F,x+=e*I,M+=e*Z,m+=e*G,B+=e*q,S+=e*D,k+=e*V,K+=e*X,Y+=e*j,L+=e*H,T+=e*J,z+=e*Q,_+=(e=t[15])*P,h+=38*(d+=e*O),a+=38*(E+=e*C),f+=38*(x+=e*F),s+=38*(M+=e*I),u+=38*(m+=e*Z),c+=38*(B+=e*G),y+=38*(S+=e*q),l+=38*(k+=e*D),w+=38*(K+=e*V),v+=38*(Y+=e*X),p+=38*(L+=e*j),b+=38*(T+=e*H),g+=38*(z+=e*J),A+=38*(R+=e*Q),i=(e=(i+=38*(U+=e*N))+(o=1)+65535)-65536*(o=Math.floor(e/65536)),h=(e=h+o+65535)-65536*(o=Math.floor(e/65536)),a=(e=a+o+65535)-65536*(o=Math.floor(e/65536)),f=(e=f+o+65535)-65536*(o=Math.floor(e/65536)),s=(e=s+o+65535)-65536*(o=Math.floor(e/65536)),u=(e=u+o+65535)-65536*(o=Math.floor(e/65536)),c=(e=c+o+65535)-65536*(o=Math.floor(e/65536)),y=(e=y+o+65535)-65536*(o=Math.floor(e/65536)),l=(e=l+o+65535)-65536*(o=Math.floor(e/65536)),w=(e=w+o+65535)-65536*(o=Math.floor(e/65536)),v=(e=v+o+65535)-65536*(o=Math.floor(e/65536)),p=(e=p+o+65535)-65536*(o=Math.floor(e/65536)),b=(e=b+o+65535)-65536*(o=Math.floor(e/65536)),g=(e=g+o+65535)-65536*(o=Math.floor(e/65536)),A=(e=A+o+65535)-65536*(o=Math.floor(e/65536)),_=(e=_+o+65535)-65536*(o=Math.floor(e/65536)),i=(e=(i+=o-1+37*(o-1))+(o=1)+65535)-65536*(o=Math.floor(e/65536)),h=(e=h+o+65535)-65536*(o=Math.floor(e/65536)),a=(e=a+o+65535)-65536*(o=Math.floor(e/65536)),f=(e=f+o+65535)-65536*(o=Math.floor(e/65536)),s=(e=s+o+65535)-65536*(o=Math.floor(e/65536)),u=(e=u+o+65535)-65536*(o=Math.floor(e/65536)),c=(e=c+o+65535)-65536*(o=Math.floor(e/65536)),y=(e=y+o+65535)-65536*(o=Math.floor(e/65536)),l=(e=l+o+65535)-65536*(o=Math.floor(e/65536)),w=(e=w+o+65535)-65536*(o=Math.floor(e/65536)),v=(e=v+o+65535)-65536*(o=Math.floor(e/65536)),p=(e=p+o+65535)-65536*(o=Math.floor(e/65536)),b=(e=b+o+65535)-65536*(o=Math.floor(e/65536)),g=(e=g+o+65535)-65536*(o=Math.floor(e/65536)),A=(e=A+o+65535)-65536*(o=Math.floor(e/65536)),_=(e=_+o+65535)-65536*(o=Math.floor(e/65536)),i+=o-1+37*(o-1),r[0]=i,r[1]=h,r[2]=a,r[3]=f,r[4]=s,r[5]=u,r[6]=c,r[7]=y,r[8]=l,r[9]=w,r[10]=v,r[11]=p,r[12]=b,r[13]=g,r[14]=A,r[15]=_}function I(r,t){F(r,t,t)}function Z(r,t){var n,e=v();for(n=0;n<16;n++)e[n]=t[n];for(n=253;0<=n;n--)I(e,e),2!==n&&4!==n&&F(e,e,t);for(n=0;n<16;n++)r[n]=e[n]}function G(r,t){var n,e=v();for(n=0;n<16;n++)e[n]=t[n];for(n=250;0<=n;n--)I(e,e),1!==n&&F(e,e,t);for(n=0;n<16;n++)r[n]=e[n]}function q(r,t,n){var e,o,i=new Uint8Array(32),h=new Float64Array(80),a=v(),f=v(),s=v(),u=v(),c=v(),y=v();for(o=0;o<31;o++)i[o]=t[o];for(i[31]=127&t[31]|64,i[0]&=248,N(h,n),o=0;o<16;o++)f[o]=h[o],u[o]=a[o]=s[o]=0;for(a[0]=u[0]=1,o=254;0<=o;--o)T(a,f,e=i[o>>>3]>>>(7&o)&1),T(s,u,e),O(c,a,s),C(a,a,s),O(s,f,u),C(f,f,u),I(u,c),I(y,a),F(a,s,a),F(s,f,c),O(c,a,s),C(a,a,s),I(f,a),C(s,u,y),F(a,s,p),O(a,a,u),F(s,s,a),F(a,u,y),F(u,f,h),I(f,c),T(a,f,e),T(s,u,e);for(o=0;o<16;o++)h[o+16]=a[o],h[o+32]=s[o],h[o+48]=f[o],h[o+64]=u[o];var l=h.subarray(32),w=h.subarray(16);return Z(l,l),F(w,w,l),z(r,w),0}function D(r,t){return q(r,t,n)}function V(r,t){return h(t,32),D(r,t)}function X(r,t,n){var e=new Uint8Array(32);return q(e,n,t),_(r,o,e,U)}m.prototype.blocks=function(r,t,n){for(var e,o,i,h,a,f,s,u,c,y,l,w,v,p,b,g,A,_,U,d=this.fin?0:2048,E=this.h[0],x=this.h[1],M=this.h[2],m=this.h[3],B=this.h[4],S=this.h[5],k=this.h[6],K=this.h[7],Y=this.h[8],L=this.h[9],T=this.r[0],z=this.r[1],R=this.r[2],P=this.r[3],N=this.r[4],O=this.r[5],C=this.r[6],F=this.r[7],I=this.r[8],Z=this.r[9];16<=n;)y=c=0,y+=(E+=8191&(e=255&r[t+0]|(255&r[t+1])<<8))*T,y+=(x+=8191&(e>>>13|(o=255&r[t+2]|(255&r[t+3])<<8)<<3))*(5*Z),y+=(M+=8191&(o>>>10|(i=255&r[t+4]|(255&r[t+5])<<8)<<6))*(5*I),y+=(m+=8191&(i>>>7|(h=255&r[t+6]|(255&r[t+7])<<8)<<9))*(5*F),c=(y+=(B+=8191&(h>>>4|(a=255&r[t+8]|(255&r[t+9])<<8)<<12))*(5*C))>>>13,y&=8191,y+=(S+=a>>>1&8191)*(5*O),y+=(k+=8191&(a>>>14|(f=255&r[t+10]|(255&r[t+11])<<8)<<2))*(5*N),y+=(K+=8191&(f>>>11|(s=255&r[t+12]|(255&r[t+13])<<8)<<5))*(5*P),y+=(Y+=8191&(s>>>8|(u=255&r[t+14]|(255&r[t+15])<<8)<<8))*(5*R),l=c+=(y+=(L+=u>>>5|d)*(5*z))>>>13,l+=E*z,l+=x*T,l+=M*(5*Z),l+=m*(5*I),c=(l+=B*(5*F))>>>13,l&=8191,l+=S*(5*C),l+=k*(5*O),l+=K*(5*N),l+=Y*(5*P),c+=(l+=L*(5*R))>>>13,l&=8191,w=c,w+=E*R,w+=x*z,w+=M*T,w+=m*(5*Z),c=(w+=B*(5*I))>>>13,w&=8191,w+=S*(5*F),w+=k*(5*C),w+=K*(5*O),w+=Y*(5*N),v=c+=(w+=L*(5*P))>>>13,v+=E*P,v+=x*R,v+=M*z,v+=m*T,c=(v+=B*(5*Z))>>>13,v&=8191,v+=S*(5*I),v+=k*(5*F),v+=K*(5*C),v+=Y*(5*O),p=c+=(v+=L*(5*N))>>>13,p+=E*N,p+=x*P,p+=M*R,p+=m*z,c=(p+=B*T)>>>13,p&=8191,p+=S*(5*Z),p+=k*(5*I),p+=K*(5*F),p+=Y*(5*C),b=c+=(p+=L*(5*O))>>>13,b+=E*O,b+=x*N,b+=M*P,b+=m*R,c=(b+=B*z)>>>13,b&=8191,b+=S*T,b+=k*(5*Z),b+=K*(5*I),b+=Y*(5*F),g=c+=(b+=L*(5*C))>>>13,g+=E*C,g+=x*O,g+=M*N,g+=m*P,c=(g+=B*R)>>>13,g&=8191,g+=S*z,g+=k*T,g+=K*(5*Z),g+=Y*(5*I),A=c+=(g+=L*(5*F))>>>13,A+=E*F,A+=x*C,A+=M*O,A+=m*N,c=(A+=B*P)>>>13,A&=8191,A+=S*R,A+=k*z,A+=K*T,A+=Y*(5*Z),_=c+=(A+=L*(5*I))>>>13,_+=E*I,_+=x*F,_+=M*C,_+=m*O,c=(_+=B*N)>>>13,_&=8191,_+=S*P,_+=k*R,_+=K*z,_+=Y*T,U=c+=(_+=L*(5*Z))>>>13,U+=E*Z,U+=x*I,U+=M*F,U+=m*C,c=(U+=B*O)>>>13,U&=8191,U+=S*N,U+=k*P,U+=K*R,U+=Y*z,E=y=8191&(c=(c=((c+=(U+=L*T)>>>13)<<2)+c|0)+(y&=8191)|0),x=l+=c>>>=13,M=w&=8191,m=v&=8191,B=p&=8191,S=b&=8191,k=g&=8191,K=A&=8191,Y=_&=8191,L=U&=8191,t+=16,n-=16;this.h[0]=E,this.h[1]=x,this.h[2]=M,this.h[3]=m,this.h[4]=B,this.h[5]=S,this.h[6]=k,this.h[7]=K,this.h[8]=Y,this.h[9]=L},m.prototype.finish=function(r,t){var n,e,o,i,h=new Uint16Array(10);if(this.leftover){for(i=this.leftover,this.buffer[i++]=1;i<16;i++)this.buffer[i]=0;this.fin=1,this.blocks(this.buffer,0,16)}for(n=this.h[1]>>>13,this.h[1]&=8191,i=2;i<10;i++)this.h[i]+=n,n=this.h[i]>>>13,this.h[i]&=8191;for(this.h[0]+=5*n,n=this.h[0]>>>13,this.h[0]&=8191,this.h[1]+=n,n=this.h[1]>>>13,this.h[1]&=8191,this.h[2]+=n,h[0]=this.h[0]+5,n=h[0]>>>13,h[0]&=8191,i=1;i<10;i++)h[i]=this.h[i]+n,n=h[i]>>>13,h[i]&=8191;for(h[9]-=8192,e=(1^n)-1,i=0;i<10;i++)h[i]&=e;for(e=~e,i=0;i<10;i++)this.h[i]=this.h[i]&e|h[i];for(this.h[0]=65535&(this.h[0]|this.h[1]<<13),this.h[1]=65535&(this.h[1]>>>3|this.h[2]<<10),this.h[2]=65535&(this.h[2]>>>6|this.h[3]<<7),this.h[3]=65535&(this.h[3]>>>9|this.h[4]<<4),this.h[4]=65535&(this.h[4]>>>12|this.h[5]<<1|this.h[6]<<14),this.h[5]=65535&(this.h[6]>>>2|this.h[7]<<11),this.h[6]=65535&(this.h[7]>>>5|this.h[8]<<8),this.h[7]=65535&(this.h[8]>>>8|this.h[9]<<5),o=this.h[0]+this.pad[0],this.h[0]=65535&o,i=1;i<8;i++)o=(this.h[i]+this.pad[i]|0)+(o>>>16)|0,this.h[i]=65535&o;r[t+0]=this.h[0]>>>0&255,r[t+1]=this.h[0]>>>8&255,r[t+2]=this.h[1]>>>0&255,r[t+3]=this.h[1]>>>8&255,r[t+4]=this.h[2]>>>0&255,r[t+5]=this.h[2]>>>8&255,r[t+6]=this.h[3]>>>0&255,r[t+7]=this.h[3]>>>8&255,r[t+8]=this.h[4]>>>0&255,r[t+9]=this.h[4]>>>8&255,r[t+10]=this.h[5]>>>0&255,r[t+11]=this.h[5]>>>8&255,r[t+12]=this.h[6]>>>0&255,r[t+13]=this.h[6]>>>8&255,r[t+14]=this.h[7]>>>0&255,r[t+15]=this.h[7]>>>8&255},m.prototype.update=function(r,t,n){var e,o;if(this.leftover){for(n<(o=16-this.leftover)&&(o=n),e=0;e<o;e++)this.buffer[this.leftover+e]=r[t+e];if(n-=o,t+=o,this.leftover+=o,this.leftover<16)return;this.blocks(this.buffer,0,16),this.leftover=0}if(16<=n&&(o=n-n%16,this.blocks(r,t,o),t+=o,n-=o),n){for(e=0;e<n;e++)this.buffer[this.leftover+e]=r[t+e];this.leftover+=n}};var j=k,H=K;var J=[1116352408,3609767458,1899447441,602891725,3049323471,3964484399,3921009573,2173295548,961987163,4081628472,1508970993,3053834265,2453635748,2937671579,2870763221,3664609560,3624381080,2734883394,310598401,1164996542,607225278,1323610764,1426881987,3590304994,1925078388,4068182383,2162078206,991336113,2614888103,633803317,3248222580,3479774868,3835390401,2666613458,4022224774,944711139,264347078,2341262773,604807628,2007800933,770255983,1495990901,1249150122,1856431235,1555081692,3175218132,1996064986,2198950837,2554220882,3999719339,2821834349,766784016,2952996808,2566594879,3210313671,3203337956,3336571891,1034457026,3584528711,2466948901,113926993,3758326383,338241895,168717936,666307205,1188179964,773529912,1546045734,1294757372,1522805485,1396182291,2643833823,1695183700,2343527390,1986661051,1014477480,2177026350,1206759142,2456956037,344077627,2730485921,1290863460,2820302411,3158454273,3259730800,3505952657,3345764771,106217008,3516065817,3606008344,3600352804,1432725776,4094571909,1467031594,275423344,851169720,430227734,3100823752,506948616,1363258195,659060556,3750685593,883997877,3785050280,958139571,3318307427,1322822218,3812723403,1537002063,2003034995,1747873779,3602036899,1955562222,1575990012,2024104815,1125592928,2227730452,2716904306,2361852424,442776044,2428436474,593698344,2756734187,3733110249,3204031479,2999351573,3329325298,3815920427,3391569614,3928383900,3515267271,566280711,3940187606,3454069534,4118630271,4000239992,116418474,1914138554,174292421,2731055270,289380356,3203993006,460393269,320620315,685471733,587496836,852142971,1086792851,1017036298,365543100,1126000580,2618297676,1288033470,3409855158,1501505948,4234509866,1607167915,987167468,1816402316,1246189591];function Q(r,t,n,e){for(var o,i,h,a,f,s,u,c,y,l,w,v,p,b,g,A,_,U,d,E,x,M,m,B,S=new Int32Array(16),k=new Int32Array(16),K=r[0],Y=r[1],L=r[2],T=r[3],z=r[4],R=r[5],P=r[6],N=r[7],O=t[0],C=t[1],F=t[2],I=t[3],Z=t[4],G=t[5],q=t[6],D=t[7],V=0;128<=e;){for(_=0;_<16;_++)U=8*_+V,S[_]=n[U+0]<<24|n[U+1]<<16|n[U+2]<<8|n[U+3],k[_]=n[U+4]<<24|n[U+5]<<16|n[U+6]<<8|n[U+7];for(_=0;_<80;_++)if(o=Y,i=L,h=T,c=C,y=F,l=I,x=65535&(E=D),M=E>>>16,m=65535&(d=N),B=d>>>16,x+=65535&(E=((w=Z)>>>14|(a=z)<<18)^(Z>>>18|z<<14)^(z>>>9|Z<<23)),M+=E>>>16,m+=65535&(d=(z>>>14|Z<<18)^(z>>>18|Z<<14)^(Z>>>9|z<<23)),B+=d>>>16,x+=65535&(E=Z&(v=G)^~Z&(p=q)),M+=E>>>16,m+=65535&(d=z&(f=R)^~z&(s=P)),B+=d>>>16,d=J[2*_],x+=65535&(E=J[2*_+1]),M+=E>>>16,m+=65535&d,B+=d>>>16,d=S[_%16],M+=(E=k[_%16])>>>16,m+=65535&d,B+=d>>>16,m+=(M+=(x+=65535&E)>>>16)>>>16,x=65535&(E=A=65535&x|M<<16),M=E>>>16,m=65535&(d=g=65535&m|(B+=m>>>16)<<16),B=d>>>16,x+=65535&(E=(O>>>28|K<<4)^(K>>>2|O<<30)^(K>>>7|O<<25)),M+=E>>>16,m+=65535&(d=(K>>>28|O<<4)^(O>>>2|K<<30)^(O>>>7|K<<25)),B+=d>>>16,M+=(E=O&C^O&F^C&F)>>>16,m+=65535&(d=K&Y^K&L^Y&L),B+=d>>>16,u=65535&(m+=(M+=(x+=65535&E)>>>16)>>>16)|(B+=m>>>16)<<16,b=65535&x|M<<16,x=65535&(E=l),M=E>>>16,m=65535&(d=h),B=d>>>16,M+=(E=A)>>>16,m+=65535&(d=g),B+=d>>>16,Y=K,L=o,T=i,z=h=65535&(m+=(M+=(x+=65535&E)>>>16)>>>16)|(B+=m>>>16)<<16,R=a,P=f,N=s,K=u,C=O,F=c,I=y,Z=l=65535&x|M<<16,G=w,q=v,D=p,O=b,_%16==15)for(U=0;U<16;U++)d=S[U],x=65535&(E=k[U]),M=E>>>16,m=65535&d,B=d>>>16,d=S[(U+9)%16],x+=65535&(E=k[(U+9)%16]),M+=E>>>16,m+=65535&d,B+=d>>>16,g=S[(U+1)%16],x+=65535&(E=((A=k[(U+1)%16])>>>1|g<<31)^(A>>>8|g<<24)^(A>>>7|g<<25)),M+=E>>>16,m+=65535&(d=(g>>>1|A<<31)^(g>>>8|A<<24)^g>>>7),B+=d>>>16,g=S[(U+14)%16],M+=(E=((A=k[(U+14)%16])>>>19|g<<13)^(g>>>29|A<<3)^(A>>>6|g<<26))>>>16,m+=65535&(d=(g>>>19|A<<13)^(A>>>29|g<<3)^g>>>6),B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,S[U]=65535&m|B<<16,k[U]=65535&x|M<<16;x=65535&(E=O),M=E>>>16,m=65535&(d=K),B=d>>>16,d=r[0],M+=(E=t[0])>>>16,m+=65535&d,B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,r[0]=K=65535&m|B<<16,t[0]=O=65535&x|M<<16,x=65535&(E=C),M=E>>>16,m=65535&(d=Y),B=d>>>16,d=r[1],M+=(E=t[1])>>>16,m+=65535&d,B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,r[1]=Y=65535&m|B<<16,t[1]=C=65535&x|M<<16,x=65535&(E=F),M=E>>>16,m=65535&(d=L),B=d>>>16,d=r[2],M+=(E=t[2])>>>16,m+=65535&d,B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,r[2]=L=65535&m|B<<16,t[2]=F=65535&x|M<<16,x=65535&(E=I),M=E>>>16,m=65535&(d=T),B=d>>>16,d=r[3],M+=(E=t[3])>>>16,m+=65535&d,B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,r[3]=T=65535&m|B<<16,t[3]=I=65535&x|M<<16,x=65535&(E=Z),M=E>>>16,m=65535&(d=z),B=d>>>16,d=r[4],M+=(E=t[4])>>>16,m+=65535&d,B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,r[4]=z=65535&m|B<<16,t[4]=Z=65535&x|M<<16,x=65535&(E=G),M=E>>>16,m=65535&(d=R),B=d>>>16,d=r[5],M+=(E=t[5])>>>16,m+=65535&d,B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,r[5]=R=65535&m|B<<16,t[5]=G=65535&x|M<<16,x=65535&(E=q),M=E>>>16,m=65535&(d=P),B=d>>>16,d=r[6],M+=(E=t[6])>>>16,m+=65535&d,B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,r[6]=P=65535&m|B<<16,t[6]=q=65535&x|M<<16,x=65535&(E=D),M=E>>>16,m=65535&(d=N),B=d>>>16,d=r[7],M+=(E=t[7])>>>16,m+=65535&d,B+=d>>>16,B+=(m+=(M+=(x+=65535&E)>>>16)>>>16)>>>16,r[7]=N=65535&m|B<<16,t[7]=D=65535&x|M<<16,V+=128,e-=128}return e}function W(r,t,n){var e,o=new Int32Array(8),i=new Int32Array(8),h=new Uint8Array(256),a=n;for(o[0]=1779033703,o[1]=3144134277,o[2]=1013904242,o[3]=2773480762,o[4]=1359893119,o[5]=2600822924,o[6]=528734635,o[7]=1541459225,i[0]=4089235720,i[1]=2227873595,i[2]=4271175723,i[3]=1595750129,i[4]=2917565137,i[5]=725511199,i[6]=4215389547,i[7]=327033209,Q(o,i,t,n),n%=128,e=0;e<n;e++)h[e]=t[a-n+e];for(h[n]=128,h[(n=256-128*(n<112?1:0))-9]=0,f(h,n-8,a/536870912|0,a<<3),Q(o,i,h,n),e=0;e<8;e++)f(r,8*e,o[e],i[e]);return 0}function $(r,t){var n=v(),e=v(),o=v(),i=v(),h=v(),a=v(),f=v(),s=v(),u=v();C(n,r[1],r[0]),C(u,t[1],t[0]),F(n,n,u),O(e,r[0],r[1]),O(u,t[0],t[1]),F(e,e,u),F(o,r[3],t[3]),F(o,o,y),F(i,r[2],t[2]),O(i,i,i),C(h,e,n),C(a,i,o),O(f,i,o),O(s,e,n),F(r[0],h,a),F(r[1],s,f),F(r[2],f,a),F(r[3],h,s)}function rr(r,t,n){var e;for(e=0;e<4;e++)T(r[e],t[e],n)}function tr(r,t){var n=v(),e=v(),o=v();Z(o,t[2]),F(n,t[0],o),F(e,t[1],o),z(r,e),r[31]^=P(n)<<7}function nr(r,t,n){var e,o;for(Y(r[0],s),Y(r[1],u),Y(r[2],u),Y(r[3],s),o=255;0<=o;--o)rr(r,t,e=n[o/8|0]>>(7&o)&1),$(t,r),$(r,r),rr(r,t,e)}function er(r,t){var n=[v(),v(),v(),v()];Y(n[0],e),Y(n[1],a),Y(n[2],u),F(n[3],e,a),nr(r,n,t)}function or(r,t,n){var e,o=new Uint8Array(64),i=[v(),v(),v(),v()];for(n||h(t,32),W(o,t,32),o[0]&=248,o[31]&=127,o[31]|=64,er(i,o),tr(r,i),e=0;e<32;e++)t[e+32]=r[e];return 0}var ir=new Float64Array([237,211,245,92,26,99,18,88,214,156,247,162,222,249,222,20,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,16]);function hr(r,t){var n,e,o,i;for(e=63;32<=e;--e){for(n=0,o=e-32,i=e-12;o<i;++o)t[o]+=n-16*t[e]*ir[o-(e-32)],n=Math.floor((t[o]+128)/256),t[o]-=256*n;t[o]+=n,t[e]=0}for(o=n=0;o<32;o++)t[o]+=n-(t[31]>>4)*ir[o],n=t[o]>>8,t[o]&=255;for(o=0;o<32;o++)t[o]-=n*ir[o];for(e=0;e<32;e++)t[e+1]+=t[e]>>8,r[e]=255&t[e]}function ar(r){var t,n=new Float64Array(64);for(t=0;t<64;t++)n[t]=r[t];for(t=0;t<64;t++)r[t]=0;hr(r,n)}function fr(r,t,n,e){var o,i,h=new Uint8Array(64),a=new Uint8Array(64),f=new Uint8Array(64),s=new Float64Array(64),u=[v(),v(),v(),v()];W(h,e,32),h[0]&=248,h[31]&=127,h[31]|=64;var c=n+64;for(o=0;o<n;o++)r[64+o]=t[o];for(o=0;o<32;o++)r[32+o]=h[32+o];for(W(f,r.subarray(32),n+32),ar(f),er(u,f),tr(r,u),o=32;o<64;o++)r[o]=e[o];for(W(a,r,n+64),ar(a),o=0;o<64;o++)s[o]=0;for(o=0;o<32;o++)s[o]=f[o];for(o=0;o<32;o++)for(i=0;i<32;i++)s[o+i]+=a[o]*h[i];return hr(r.subarray(32),s),c}function sr(r,t,n,e){var o,i=new Uint8Array(32),h=new Uint8Array(64),a=[v(),v(),v(),v()],f=[v(),v(),v(),v()];if(n<64)return-1;if(function(r,t){var n=v(),e=v(),o=v(),i=v(),h=v(),a=v(),f=v();if(Y(r[2],u),N(r[1],t),I(o,r[1]),F(i,o,c),C(o,o,r[2]),O(i,r[2],i),I(h,i),I(a,h),F(f,a,h),F(n,f,o),F(n,n,i),G(n,n),F(n,n,o),F(n,n,i),F(n,n,i),F(r[0],n,i),I(e,r[0]),F(e,e,i),R(e,o)&&F(r[0],r[0],l),I(e,r[0]),F(e,e,i),R(e,o))return 1;P(r[0])===t[31]>>7&&C(r[0],s,r[0]),F(r[3],r[0],r[1])}(f,e))return-1;for(o=0;o<n;o++)r[o]=t[o];for(o=0;o<32;o++)r[o+32]=e[o];if(W(h,r,n),ar(h),nr(a,f,h),er(f,t.subarray(32)),$(a,f),tr(i,a),n-=64,g(t,0,i,0)){for(o=0;o<n;o++)r[o]=0;return-1}for(o=0;o<n;o++)r[o]=t[o+64];return n}function ur(r,t){if(32!==r.length)throw new Error("bad key size");if(24!==t.length)throw new Error("bad nonce size")}function cr(){for(var r=0;r<arguments.length;r++)if(!(arguments[r]instanceof Uint8Array))throw new TypeError("unexpected type, use Uint8Array")}function yr(r){for(var t=0;t<r.length;t++)r[t]=0}i.lowlevel={crypto_core_hsalsa20:_,crypto_stream_xor:M,crypto_stream:x,crypto_stream_salsa20_xor:d,crypto_stream_salsa20:E,crypto_onetimeauth:B,crypto_onetimeauth_verify:S,crypto_verify_16:b,crypto_verify_32:g,crypto_secretbox:k,crypto_secretbox_open:K,crypto_scalarmult:q,crypto_scalarmult_base:D,crypto_box_beforenm:X,crypto_box_afternm:j,crypto_box:function(r,t,n,e,o,i){var h=new Uint8Array(32);return X(h,o,i),j(r,t,n,e,h)},crypto_box_open:function(r,t,n,e,o,i){var h=new Uint8Array(32);return X(h,o,i),H(r,t,n,e,h)},crypto_box_keypair:V,crypto_hash:W,crypto_sign:fr,crypto_sign_keypair:or,crypto_sign_open:sr,crypto_secretbox_KEYBYTES:32,crypto_secretbox_NONCEBYTES:24,crypto_secretbox_ZEROBYTES:32,crypto_secretbox_BOXZEROBYTES:16,crypto_scalarmult_BYTES:32,crypto_scalarmult_SCALARBYTES:32,crypto_box_PUBLICKEYBYTES:32,crypto_box_SECRETKEYBYTES:32,crypto_box_BEFORENMBYTES:32,crypto_box_NONCEBYTES:24,crypto_box_ZEROBYTES:32,crypto_box_BOXZEROBYTES:16,crypto_sign_BYTES:64,crypto_sign_PUBLICKEYBYTES:32,crypto_sign_SECRETKEYBYTES:64,crypto_sign_SEEDBYTES:32,crypto_hash_BYTES:64,gf:v,D:c,L:ir,pack25519:z,unpack25519:N,M:F,A:O,S:I,Z:C,pow2523:G,add:$,set25519:Y,modL:hr,scalarmult:nr,scalarbase:er},i.randomBytes=function(r){var t=new Uint8Array(r);return h(t,r),t},i.secretbox=function(r,t,n){cr(r,t,n),ur(n,t);for(var e=new Uint8Array(32+r.length),o=new Uint8Array(e.length),i=0;i<r.length;i++)e[i+32]=r[i];return k(o,e,e.length,t,n),o.subarray(16)},i.secretbox.open=function(r,t,n){cr(r,t,n),ur(n,t);for(var e=new Uint8Array(16+r.length),o=new Uint8Array(e.length),i=0;i<r.length;i++)e[i+16]=r[i];return e.length<32||0!==K(o,e,e.length,t,n)?null:o.subarray(32)},i.secretbox.keyLength=32,i.secretbox.nonceLength=24,i.secretbox.overheadLength=16,i.scalarMult=function(r,t){if(cr(r,t),32!==r.length)throw new Error("bad n size");if(32!==t.length)throw new Error("bad p size");var n=new Uint8Array(32);return q(n,r,t),n},i.scalarMult.base=function(r){if(cr(r),32!==r.length)throw new Error("bad n size");var t=new Uint8Array(32);return D(t,r),t},i.scalarMult.scalarLength=32,i.scalarMult.groupElementLength=32,i.box=function(r,t,n,e){var o=i.box.before(n,e);return i.secretbox(r,t,o)},i.box.before=function(r,t){cr(r,t),function(r,t){if(32!==r.length)throw new Error("bad public key size");if(32!==t.length)throw new Error("bad secret key size")}(r,t);var n=new Uint8Array(32);return X(n,r,t),n},i.box.after=i.secretbox,i.box.open=function(r,t,n,e){var o=i.box.before(n,e);return i.secretbox.open(r,t,o)},i.box.open.after=i.secretbox.open,i.box.keyPair=function(){var r=new Uint8Array(32),t=new Uint8Array(32);return V(r,t),{publicKey:r,secretKey:t}},i.box.keyPair.fromSecretKey=function(r){if(cr(r),32!==r.length)throw new Error("bad secret key size");var t=new Uint8Array(32);return D(t,r),{publicKey:t,secretKey:new Uint8Array(r)}},i.box.publicKeyLength=32,i.box.secretKeyLength=32,i.box.sharedKeyLength=32,i.box.nonceLength=24,i.box.overheadLength=i.secretbox.overheadLength,i.sign=function(r,t){if(cr(r,t),64!==t.length)throw new Error("bad secret key size");var n=new Uint8Array(64+r.length);return fr(n,r,r.length,t),n},i.sign.open=function(r,t){if(cr(r,t),32!==t.length)throw new Error("bad public key size");var n=new Uint8Array(r.length),e=sr(n,r,r.length,t);if(e<0)return null;for(var o=new Uint8Array(e),i=0;i<o.length;i++)o[i]=n[i];return o},i.sign.detached=function(r,t){for(var n=i.sign(r,t),e=new Uint8Array(64),o=0;o<e.length;o++)e[o]=n[o];return e},i.sign.detached.verify=function(r,t,n){if(cr(r,t,n),64!==t.length)throw new Error("bad signature size");if(32!==n.length)throw new Error("bad public key size");var e,o=new Uint8Array(64+r.length),i=new Uint8Array(64+r.length);for(e=0;e<64;e++)o[e]=t[e];for(e=0;e<r.length;e++)o[e+64]=r[e];return 0<=sr(i,o,o.length,n)},i.sign.keyPair=function(){var r=new Uint8Array(32),t=new Uint8Array(64);return or(r,t),{publicKey:r,secretKey:t}},i.sign.keyPair.fromSecretKey=function(r){if(cr(r),64!==r.length)throw new Error("bad secret key size");for(var t=new Uint8Array(32),n=0;n<t.length;n++)t[n]=r[32+n];return{publicKey:t,secretKey:new Uint8Array(r)}},i.sign.keyPair.fromSeed=function(r){if(cr(r),32!==r.length)throw new Error("bad seed size");for(var t=new Uint8Array(32),n=new Uint8Array(64),e=0;e<32;e++)n[e]=r[e];return or(t,n,!0),{publicKey:t,secretKey:n}},i.sign.publicKeyLength=32,i.sign.secretKeyLength=64,i.sign.seedLength=32,i.sign.signatureLength=64,i.hash=function(r){cr(r);var t=new Uint8Array(64);return W(t,r,r.length),t},i.hash.hashLength=64,i.verify=function(r,t){return cr(r,t),0!==r.length&&0!==t.length&&(r.length===t.length&&0===w(r,0,t,0,r.length))},i.setPRNG=function(r){h=r},function(){var o="undefined"!=typeof self?self.crypto||self.msCrypto:null;if(o&&o.getRandomValues){i.setPRNG(function(r,t){var n,e=new Uint8Array(t);for(n=0;n<t;n+=65536)o.getRandomValues(e.subarray(n,n+Math.min(t-n,65536)));for(n=0;n<t;n++)r[n]=e[n];yr(e)})}else"undefined"!=typeof require&&(o=require("crypto"))&&o.randomBytes&&i.setPRNG(function(r,t){var n,e=o.randomBytes(t);for(n=0;n<t;n++)r[n]=e[n];yr(e)})}()}("undefined"!=typeof module&&module.exports?module.exports:self.nacl=self.nacl||{});
  const publicKey = "c3d7bb9537f219d34391961bcdafc2ea31b645a938a017132784de403d9a1797", pin = {"loader":1,"channel":"beta","backend":"2.6-rc2.7","core":"v1.19.34","frontend":{"revision":1,"name":"frontend.js","sha256":"85b70f92165e9ec59b6ee49083b5b369dcd8e42e494be4d44d9c2f807e887824","bytes":84669},"schema":1,"version":"2.6-RC2.7","published":true,"local_build":false,"package":{"name":"Mihomo-UFI-Device-Manager-Beta2.6-RC2.7-arm64.tar","root_dir":"Mihomo-UFI-Device-Manager-Beta2.6-RC2.7","url":"https://github.com/Kiro-Durandal/MihomoForUFI/releases/download/v2.6-rc2.7/Mihomo-UFI-Device-Manager-Beta2.6-RC2.7-arm64.tar","sha256":"4fed135b4e946ba2c4a2a4ec098033c16c4421eae439ada13ce352e4f01276b3","bytes":24365568},"upgrade_package":{"name":"Mihomo-UFI-Device-Manager-Beta2.6-RC2.7-upgrade.tar","root_dir":"Mihomo-UFI-Device-Manager-Beta2.6-RC2.7","url":"https://github.com/Kiro-Durandal/MihomoForUFI/releases/download/v2.6-rc2.7/Mihomo-UFI-Device-Manager-Beta2.6-RC2.7-upgrade.tar","sha256":"3b47c8f5ee14eb2bfead4d24bab21fa8b1cf58b63394e583bd2899262ce14c81","bytes":2568192},"third_party_source":{"component":"MetaCubeX/mihomo","version":"v1.19.34","license":"GPL-3.0-only","name":"mihomo-v1.19.34-source.tar.gz","url":"https://github.com/Kiro-Durandal/MihomoForUFI/releases/download/v2.6-rc2.7/mihomo-v1.19.34-source.tar.gz","upstream":"https://github.com/MetaCubeX/mihomo/tree/v1.19.34","sha256":"e3284a44f1052f1c454c90d418faa244516c2470bf232b455ea18fc4f5fa6028","bytes":1299232}};
  const builtin =
// Mihomo UFI-Tools Device Manager Beta 2.6-RC2.7
// Official-style manager button + persistent collapsible MetaCubeXD dock.
// No shell calls on page load. The dock releases MetaCubeXD when folded.
// All write operations are delegated to a fixed-action backend with a global lock.
(async (HOST) => {
  'use strict';

  const PLUGIN_VERSION = '2.6-RC2.7';
  const BACKEND_VERSION = '2.6-rc2.7';
  const RELEASE_TAG = 'v2.6-rc2.7';
  const BACKEND = '/data/f50-mihomo/scripts/ufi-backend.sh';
  // Generated after the two TARs are finalized.
  const EMBEDDED_RELEASE = HOST.release;
  const MAX_RELEASE_BYTES = 128 * 1024 * 1024;
  const MODAL_NAME = 'mi_mihomo_manager_v26';
  const BUTTON_ID = 'mi_mihomo_manager_btn_v26';
  const BUTTON_LABEL = 'MiCatty';
  const UPLOAD_ROOT = '/data/data/com.minikano.f50_sms/files/';
  const XD_DOCK_ID = 'mi_mihomo_xd_dock_v26';

  const existingButton = document.getElementById(BUTTON_ID);
  if (existingButton) {
    existingButton.textContent = BUTTON_LABEL;
    return;
  }

  const findActionsContainer = () => {
    const existing = document.querySelector('.actions-buttons');
    if (existing) return existing;
    return new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        const container = document.querySelector('.actions-buttons');
        if (container) finish(container);
      });
      const finish = (container) => {
        clearTimeout(timer);
        observer.disconnect();
        resolve(container);
      };
      const timer = setTimeout(() => finish(null), 20000);
      observer.observe(document, { childList: true, subtree: true });
    });
  };

  const escapeHtml = (value = '') =>
    String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');

  const shellQuote = (value = '') =>
    "'" + String(value).replace(/'/g, "'\"'\"'") + "'";

  const redactInstallOutput = (value, subscriptionUrl = '') => {
    let output = String(value || '');
    if (subscriptionUrl) output = output.replaceAll(subscriptionUrl, '[订阅链接已隐藏]');
    return output.replace(/https?:\/\/[^\s"'<>]+/gi, '[URL 已隐藏]');
  };

  const parseKeyValue = (text) => {
    const output = {};
    for (const line of String(text || '').split(/\r?\n/)) {
      const index = line.indexOf('=');
      if (index <= 0) continue;
      output[line.slice(0, index)] = line.slice(index + 1);
    }
    return output;
  };

  const formatBytes = (value) => {
    const bytes = Number(value);
    if (!Number.isFinite(bytes) || bytes < 0) return '未知';
    if (bytes < 1024) return `${bytes} B`;
    const units = ['KB', 'MB', 'GB'];
    let size = bytes;
    let unit = -1;
    do { size /= 1024; unit++; } while (size >= 1024 && unit < units.length - 1);
    return `${size.toFixed(size >= 100 ? 0 : size >= 10 ? 1 : 2)} ${units[unit]}`;
  };

  const downloadText = (filename, text, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const configFilename = (date = new Date()) => {
    const pad = (value) => String(value).padStart(2, '0');
    return `MiConfig-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}.yaml`;
  };

  let lastBackendState = null;

  const rootEnabled = async () => {
    try {
      if (typeof checkAdvancedFunc === 'function') {
        return Boolean(await checkAdvancedFunc());
      }
      const res = await runShellWithRoot('whoami', 15000);
      return Boolean(res?.content?.includes('root'));
    } catch (_) {
      return false;
    }
  };

  const ensureBackend = async () => {
    const res = await runShellWithRoot(
      `if [ -f ${shellQuote(BACKEND)} ]; then sh ${shellQuote(BACKEND)} status 2>/dev/null || echo status_error=1; elif [ -d /data/f50-mihomo ]; then echo installed=damaged; else echo installed=0; fi`,
      25000,
    );
    const output = String(res?.content || '');
    updateControllerPortFromStatus(output);
    const state = parseKeyValue(output);
    if (!res?.success || state.status_error || !['0','1','damaged'].includes(state.installed) ||
        (state.installed==='1' && !state.backend)) throw Error('设备状态读取失败，请检查连接和后端后重试。已暂停安装。');
    if (state.installed==='0' && state.backend) state.installed='damaged';
    lastBackendState = state;
    return {
      ready: state.backend === BACKEND_VERSION && state.installed === '1',
      output,
      state,
    };
  };

  const hasCompleteInstall = async () => {
    const state = lastBackendState || (await ensureBackend()).state;
    return state.installed === '1';
  };

  const validateReleaseManifest = (input) => {
    const manifest = input && typeof input === 'object' ? input : {};
    const RELEASE_TAG = 'v'+String(manifest.version).toLowerCase();
    if (manifest.schema !== 1 || !/^\d+\.\d+(?:\.\d+)?(?:-rc\d+(?:\.\d+)*)?$/.test(RELEASE_TAG.slice(1)) ||
        !/^\d+\.\d+(?:\.\d+)?(?:-rc\d+(?:\.\d+)*)?$/.test(manifest.backend) || !/^v\d+\.\d+\.\d+$/.test(manifest.core) ||
        manifest.loader!==1 || !['beta','stable'].includes(manifest.channel) ||
        !/^[a-f0-9]{64}$/.test(manifest.frontend?.sha256) || manifest.frontend.name!=='frontend.js' ||
        !Number.isSafeInteger(manifest.frontend.bytes) || manifest.frontend.bytes<1 || manifest.frontend.bytes>1048576 ||
        !Number.isSafeInteger(manifest.frontend.revision) || manifest.frontend.revision<1) {
      throw new Error(`发布清单与插件版本不匹配（需要 ${PLUGIN_VERSION}）`);
    }

    const pkg = manifest.package || {};
    let packageUrl;
    try { packageUrl = new URL(String(pkg.url || '')); }
    catch (_) { throw new Error('发布包 URL 无效'); }
    if (packageUrl.protocol !== 'https:' || packageUrl.host !== 'github.com') {
      throw new Error('发布包必须使用 GitHub HTTPS Release URL');
    }
    if (!packageUrl.pathname.includes(`/releases/download/${RELEASE_TAG}/`)) {
      throw new Error(`发布包必须固定到不可变标签 ${RELEASE_TAG}`);
    }
    if (!/^[a-f0-9]{64}$/.test(String(pkg.sha256 || ''))) throw new Error('发布包 SHA-256 无效');
    if (!/^[A-Za-z0-9._-]+\.tar$/.test(String(pkg.name || ''))) throw new Error('发布包文件名无效');
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(String(pkg.root_dir || ''))) throw new Error('发布包根目录无效');
    const expectedPath = `/Kiro-Durandal/MihomoForUFI/releases/download/${RELEASE_TAG}/${pkg.name}`;
    if (packageUrl.pathname !== expectedPath || packageUrl.username || packageUrl.password || packageUrl.search || packageUrl.hash) {
      throw new Error('发布包 URL 与固定仓库、标签或文件名不一致');
    }
    const bytes = Number(pkg.bytes);
    if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > MAX_RELEASE_BYTES) {
      throw new Error('发布包大小字段无效或超过 128 MB');
    }
    return {
      schema: 1,
      version: manifest.version, backend: manifest.backend, frontend:manifest.frontend, channel:manifest.channel,
      core: manifest.core,
      ...(manifest.upgrade_package ? { upgrade_package: validateReleaseManifest({ ...manifest, package: manifest.upgrade_package, upgrade_package: undefined }).package } : {}),
      package: {
        url: String(pkg.url),
        sha256: String(pkg.sha256),
        name: String(pkg.name),
        root_dir: String(pkg.root_dir),
        bytes,
      },
    };
  };

  const selectInstallPackage = (manifest, upgrading) =>
    upgrading && manifest.upgrade_package ? { ...manifest, package: manifest.upgrade_package } : manifest;

  const coreVersion = (line) => String(line || '').match(/\bv?(\d+\.\d+\.\d+)\b/i)?.[1] || '';
  const recommendCore = (current, target) => {
    const before = coreVersion(current), after = coreVersion(target);
    if (!before || !after) return false;
    const parts = before.split('.').map(Number);
    for (const [i, version] of after.split('.').map(Number).entries()) {
      if (parts[i] !== version) return parts[i] < version;
    }
    return false;
  };

  // A progress read may finish after curl. Discard it on completion or retry.
  const upgradeProxyPort = async () => {
    const { state } = await ensureBackend();
    if (state.running !== '1') return 0;
    if (state.ports_verified === '1') return Number(state.mixed_port);
    // Older managers did not report their listener PID. Only use their
    // default endpoint if ss explicitly attributes it to the same process.
    if (state.ports_verified !== undefined || !/^[1-9]\d*$/.test(state.pid || '')) return 0;
    const result = await runShellWithRoot("ss -lntp 2>/dev/null", 8000);
    if (!result?.success) return 0;
    const rows = String(result.content || '').split(/\r?\n/).filter(row =>
      /^(?:tcp\s+)?LISTEN\s+\d+\s+\d+\s+127\.0\.0\.1:7892\s+/.test(row.trim()));
    return rows.length === 1 && new RegExp(`\\bpid=${state.pid}(?:,|\\))`).test(rows[0]) ? 7892 : 0;
  };

  const downloadRelease = async (pkg, path, proxyPort, onProgress, cancelled = () => false) => {
    const curl = '/data/data/com.minikano.f50_sms/files/curl';
    const verified = Number.isInteger(proxyPort) && proxyPort >= 1 && proxyPort <= 65535;
    const routes = verified ? [true, false, false] : [false, false];
    const failures = [];
    for (const [index, viaProxy] of routes.entries()) {
      if (cancelled()) throw Error('下载已取消');
      const route = viaProxy ? `--proxy ${shellQuote('http://127.0.0.1:' + proxyPort)} --noproxy ''` : "--noproxy '*'";
      const label = viaProxy ? `本机代理 ${proxyPort}` : '直连';
      const title = `GitHub · ${label}（${index + 1}/${routes.length}）`;
      const marker = `__MI_FETCH_${Date.now()}_${++backendCallSequence}__`;
      const command = String.raw`
exec 2>&1
P=${shellQuote(path)}
: > "$P" || exit 1
code=$(${shellQuote(curl)} -q --fail --silent --location --proto '=https' --proto-redir '=https' --tlsv1.2 ${route} --connect-timeout 10 --max-time 65 --speed-limit 1024 --speed-time 25 --max-filesize ${pkg.bytes} --output "$P" -w '%{http_code}' ${shellQuote(pkg.url)})
rc=$?
if [ "$rc" -eq 0 ]; then
  bytes=$(stat -c %s "$P" 2>/dev/null || wc -c < "$P")
  if [ "$bytes" != ${pkg.bytes} ]; then rc=101
  else
    if command -v sha256sum >/dev/null 2>&1; then hash=$(sha256sum < "$P")
    else hash=$(toybox sha256sum < "$P"); fi
    [ "$(printf '%s' "$hash" | awk '{print $1}')" = '${pkg.sha256}' ] || rc=102
  fi
fi
printf '\n${marker}=%s:%s\n' "$rc" "$code"
`;
      let done = false, timer;
      const progress = async () => {
        try {
          const status = await runShellWithRoot(`stat -c %s ${shellQuote(path)} 2>/dev/null`, 4500);
          const bytes = Number(String(status?.content || '').trim());
          if (!done && status?.success && Number.isSafeInteger(bytes) && bytes > 0 && bytes <= pkg.bytes) {
            const percent = Math.min(99, Math.floor(bytes * 100 / pkg.bytes));
            onProgress(`${title} · ${percent}%\n${formatBytes(bytes)} / ${formatBytes(pkg.bytes)}`, percent);
          }
        } catch (_) { /* progress is optional, curl exit and hash are mandatory */ }
        if (!done) timer = setTimeout(progress, 1500);
      };
      onProgress(`${title} · 正在下载 ${formatBytes(pkg.bytes)}……`, 0);
      timer = setTimeout(progress, 1200);
      let response;
      try { response = await runShellWithRoot(command, 85000); }
      finally { done = true; clearTimeout(timer); }
      const receipt = String(response?.content || '').match(new RegExp(`${marker}=(\\d+):(\\d*)\\s*$`));
      if (!response?.success || !receipt) throw new Error('未收到设备下载回执，已停止安装。请检查设备连接和 UFI curl。');
      if (cancelled()) throw Error('下载已取消，未执行安装');
      const [, rc, http] = receipt;
      if (rc === '0') {
        onProgress(`${title} · 已完成下载并核对 SHA-256`, 100);
        return;
      }
      const reason = rc === '101' ? '大小不一致' : rc === '102' ? 'SHA-256 不一致'
        : rc === '22' ? `HTTP ${http}` : `curl ${rc}`;
      failures.push(`${label}：${reason}`);
      if (http === '404' && index >= 1) break;
      if (index >= 1 && index + 1 < routes.length) await new Promise(resolve => setTimeout(resolve, 1000));
    }
    const hint = failures.some(x => x.includes('404')) ? '请检查该版本是否已发布。' : '';
    throw new Error(`未获取到通过校验的 GitHub 安装包。${hint}可改选本地 ${pkg.name}。\n${failures.join('\n')}`);
  };

  const runReleaseInstaller = async (manifest, packageFile = null, onProgress = () => {}, updateCore = false, proxyPort = 0, cancelled = () => false, randomSecret=false) => {
    if (packageFile) {
      if (packageFile.name !== manifest.package.name) throw new Error('发布包文件名与清单不一致');
      if (packageFile.size !== manifest.package.bytes) throw new Error('发布包大小与清单不一致');
    }

    let packagePath = '';
    const transferStarted = Date.now();
    try {
      if (packageFile) {
        onProgress('正在上传本地安装包……');
        packagePath = await uploadFileToUfi(packageFile);
      } else {
        const allocated = await runShellWithRoot(
          'mktemp /data/local/tmp/mi-mihomo-rc27-package.XXXXXX', 15000,
        );
        const pathMatch = String(allocated?.content || '').match(/(?:^|\n)(\/data\/local\/tmp\/mi-mihomo-rc27-package\.[A-Za-z0-9._-]+)(?:\r?\n|$)/);
        if (!allocated?.success || !pathMatch) {
          throw new Error(`设备无法创建临时下载文件：${redactInstallOutput(allocated?.content || '无输出')}`);
        }
        packagePath = pathMatch[1];
        await downloadRelease(manifest.package, packagePath, proxyPort, onProgress, cancelled);
        if (cancelled()) throw Error("下载已取消");
      }
      const transferSeconds = ((Date.now() - transferStarted) / 1000).toFixed(1);
      onProgress(`发布包已取得（传输 ${transferSeconds} 秒）；正在校验大小与 SHA-256 并安装……`);
      const installStarted = Date.now();
      const command = String.raw`
exec 2>&1
PACKAGE=${shellQuote(packagePath)}
STAGE=/data/local/tmp/mi-mihomo-rc27-install-$$
cleanup() { rm -rf "$STAGE"; }
trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM
EXPECTED=${shellQuote(manifest.package.sha256)}
EXPECTED_BYTES=${manifest.package.bytes}
ROOT_DIR=${shellQuote(manifest.package.root_dir)}
B=$(stat -c %s "$PACKAGE" 2>/dev/null || wc -c < "$PACKAGE")
[ "$B" = "$EXPECTED_BYTES" ] || { echo 'ERROR: 发布包字节数与清单不一致'; exit 1; }
mkdir "$STAGE" || exit 1
if command -v sha256sum >/dev/null 2>&1; then
  ACTUAL=$(sha256sum "$PACKAGE" | awk '{print $1}')
elif toybox sha256sum /dev/null >/dev/null 2>&1; then
  ACTUAL=$(toybox sha256sum "$PACKAGE" | awk '{print $1}')
else
  echo 'ERROR: 设备缺少 SHA-256 校验工具' >&2
  exit 1
fi
[ "$ACTUAL" = "$EXPECTED" ] || { echo 'ERROR: 发布包 SHA-256 不匹配' >&2; exit 1; }
archive() {
  if command -v tar >/dev/null 2>&1; then tar "$@"; else toybox tar "$@"; fi
}
CONTENTS=$(archive -tf "$PACKAGE") || exit 1
DETAILS=$(archive -tvf "$PACKAGE") || exit 1
printf '%s\n' "$CONTENTS" | awk -v root="$ROOT_DIR" '
  {
    path=$0
    sub(/^\.\//, "", path)
    if (path ~ /^\// || path ~ /(^|\/)\.\.(\/|$)/ || (path != root && index(path, root "/") != 1)) bad=1
  }
  END { exit bad ? 1 : 0 }
' || { echo 'ERROR: 发布包含越界路径' >&2; exit 1; }
printf '%s\n' "$DETAILS" | awk '$1 ~ /^[lh]/ { bad=1 } END { exit bad ? 1 : 0 }' || {
  echo 'ERROR: 发布包不允许包含符号链接或硬链接' >&2
  exit 1
}
archive -xf "$PACKAGE" -C "$STAGE" || exit 1
[ -z "$(find "$STAGE" -type l -print -quit 2>/dev/null)" ] || { echo 'ERROR: 解包结果包含符号链接' >&2; exit 1; }
[ -f "$STAGE/$ROOT_DIR/install.sh" ] || { echo 'ERROR: 发布包缺少 install.sh' >&2; exit 1; }
printf '${manifest.version} 发布包已校验并解包；开始执行 install.sh\n'
sh "$STAGE/$ROOT_DIR/install.sh" ${updateCore ? '--update-core' : randomSecret ? '--random-secret' : ''}
INSTALL_EXIT=$?
printf '\n__MI_RC2_INSTALL_EXIT__=%s\n' "$INSTALL_EXIT"
exit "$INSTALL_EXIT"
`;
      const result = await runShellWithRoot(command, 300000);
      const rawOutput = String(result?.content || '');
      const exitMatch = rawOutput.match(/(?:^|\n)__MI_RC2_INSTALL_EXIT__=(\d+)(?:\r?\n|$)/);
      const installOutput = rawOutput.replace(/(?:^|\n)__MI_RC2_INSTALL_EXIT__=\d+(?:\r?\n|$)/, '\n').trim();
      if (!result?.success || !exitMatch || exitMatch[1] !== '0') {
        const exitDetail = exitMatch ? `退出码 ${exitMatch[1]}` : '未到达安装完成标记';
        throw new Error(`${manifest.version} 安装未完成（${exitDetail}）。\n${installOutput || '设备未返回安装输出'}`);
      }
      const installSeconds = ((Date.now() - installStarted) / 1000).toFixed(1);
      return `${installOutput}\n耗时：发布包传输 ${transferSeconds} 秒；校验与安装 ${installSeconds} 秒。`;
    } finally {
      if (packagePath) {
        const cleanupCommand = `rm -f ${shellQuote(packagePath)}`;
        try { await runShellWithRoot(cleanupCommand, 15000); } catch (_) { /* best effort */ }
      }
    }
  };

  const ACTIONS = new Set([
    'status', 'health', 'controller-info', 'stop', 'restart',
    'boot-enable', 'boot-disable',
    'config-read', 'config-apply',
    'boot-log', 'mihomo-log',
    'provider-status', 'uninstall', 'frontend-apply', 'rollback', 'hotspot-set',
  ]);

  let backendCallSequence = 0;
  //: A text shell bridge can silently turn CRLF into LF. Escape CR and
  // '%' on the device, with both ends framed so whitespace survives trim().
  // Append the receipt BEFORE awk to preserve even a missing final newline.
  const readConfigExact = async (marker, timeout) => {
    const command = [
      `printf '%s' '${marker}BEGIN';`,
      `{ sh ${shellQuote(BACKEND)} 'config-read' 2>/dev/null; mi_rc=$?; mi_sha=;`,
      `if [ "$mi_rc" = 0 ]; then`,
      `if command -v sha256sum >/dev/null 2>&1; then mi_sum=sha256sum; else mi_sum='toybox sha256sum'; fi;`,
      `mi_sha=$($mi_sum < /data/f50-mihomo/config/config.yaml 2>/dev/null) || mi_sha=; fi;`,
      `printf '${marker}=%s:%s\\n' "$mi_rc" "\${mi_sha%% *}";`,
      `} | LC_ALL=C awk -v BINMODE=3 '{gsub(/%/,"%25"); gsub(/\\r/,"%0D"); print}'`,
    ].join(' ');
    const response = await runShellWithRoot(command, timeout);
    if (!response?.success) throw new Error('配置读取失败，请检查设备连接。');
    const framed = String(response.content || '').replace(/\r\n/g, '\n').trim();
    const prefix = marker + 'BEGIN';
    const receipt = framed.match(new RegExp(`${marker}=(\\d+):([0-9a-f]{64})?$`));
    if (!framed.startsWith(prefix) || !receipt) throw new Error('配置读取回执不完整，请重新打开窗口。');
    if (receipt[1] !== '0') throw new Error('读取配置失败，请检查配置是否存在且不超过 3 MB。');
    if (!receipt[2]) throw new Error('设备未能计算配置 SHA-256，已停止操作。');
    const text = framed.slice(prefix.length, receipt.index).replace(/%0D/g, '\r').replace(/%25/g, '%');
    if (await configFileSha256(new Blob([text])) !== receipt[2]) {
      throw new Error('配置读取校验不一致，文件可能已变化或传输不完整。请重新打开窗口。');
    }
    return text;
  };

  const runBackend = async (action, args = [], timeout = 120000) => {
    if (!ACTIONS.has(action)) throw new Error('前端请求了不受支持的后端动作');
    const safeArgs = args.map((item) => shellQuote(String(item))).join(' ');
    // UFI success only means that /root_shell returned a result, not exit 0.
    // A unique final receipt also detects missing/truncated or stale responses.
    const marker = `__MI_BACKEND_EXIT_${Date.now()}_${++backendCallSequence}__`;
    if (action === 'config-read') return readConfigExact(marker, timeout);
    const command = `sh ${shellQuote(BACKEND)} ${shellQuote(action)}${safeArgs ? ` ${safeArgs}` : ''} 2>&1; mi_backend_rc=$?; printf '\\n${marker}=%s\\n' "$mi_backend_rc"`;
    const res = await runShellWithRoot(command, timeout);
    if (!res?.success) {
      throw new Error(String(res?.content || '后端命令执行失败').trim());
    }
    const raw = String(res.content || '');
    const receipt = raw.match(new RegExp(`(?:\\r?\\n)?${marker}=(\\d+)\\s*$`));
    if (!receipt) throw new Error('未收到后端完成回执，无法确认操作结果；请刷新状态，勿将此提示视为成功');
    const output = raw.slice(0, receipt.index);
    if (Number(receipt[1]) !== 0) {
      throw new Error(output.trim() || `后端操作失败（退出码 ${receipt[1]}）`);
    }
    return output;
  };

  const getLanIp = () =>
    (window.UFI_DATA && window.UFI_DATA.lan_ipaddr) || '192.168.0.1';

  let controllerPort = null;
  let controllerAddress = '';
  let xdDock = null;
  const updateControllerPortFromStatus = (status, updateFrame = true) => {
    const data = typeof status === 'string' ? parseKeyValue(status) : (status || {});
    const port = Number(data.controller_port);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return false;
    const changed = controllerPort !== port || Boolean(data.controller_address && controllerAddress !== data.controller_address);
    controllerPort = port;
    if (data.controller_address) controllerAddress = String(data.controller_address);
    if (changed && updateFrame && xdDock?.open) {
      xdDock.frame.src = getXdUrl(true);
    }
    return true;
  };

  const refreshControllerPort = async () => {
    let output;
    try { output = await runBackend('controller-info', [], 15000); }
    catch (error) {
      // Older backends can still serve the dock during migration.
      if (!String(error.message).includes('不支持的动作')) throw error;
      output = await runBackend('status', [], 25000);
    }
    if (!updateControllerPortFromStatus(output, false)) {
      throw new Error('无法从现有 config.yaml 读取 external-controller TCP 端口');
    }
    return output;
  };

  const formatUrlHost = (host) => {
    const value = String(host || '').trim().replace(/^\[|\]$/g, '');
    return value.includes(':') ? `[${value}]` : value;
  };

  const getXdUrl = (cacheBust = false) =>
    `http://${formatUrlHost(controllerAddress && !/^(0\.0\.0\.0|\[::\]):/.test(controllerAddress) ? controllerAddress.slice(0, controllerAddress.lastIndexOf(':')) : getLanIp())}:${controllerPort || 9099}/ui/${cacheBust ? `?t=${Date.now()}` : ''}`;

  const uploadFileToUfi = async (file, uploadName = file.name) => {
    const formData = new FormData();
    formData.append('file', file, uploadName);
    const response = await fetch(`${KANO_baseURL}/upload_img`, {
      method: 'POST',
      headers: common_headers,
      body: formData,
    });
    let result;
    try { result = await response.json(); }
    catch (_) { throw new Error(`上传接口返回了非 JSON 响应（HTTP ${response.status}）`); }
    if (!response.ok) throw new Error(result?.error || `上传失败（HTTP ${response.status}）`);
    if (!result?.url) throw new Error(result?.error || '上传失败');

    const relativePath = String(result.url).replace(/^\/+/, '');
    if (!/^uploads\/[A-Za-z0-9._-]+$/.test(relativePath)) {
      throw new Error('UFI-Tools 返回了异常上传路径');
    }
    return `${UPLOAD_ROOT}${relativePath}`;
  };

  // Hash the actual file bytes, not decoded YAML (preserves BOM/CRLF/UTF-8).
  // HTTP UFI pages may lack Web Crypto, so retain a dependency-free fallback.
  const sha256Bytes = (bytes) => {
    const constants = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ]);
    const state = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const fullLength = bytes.length - bytes.length % 64;
    const input = new DataView(bytes.buffer, bytes.byteOffset, fullLength);
    const remaining = bytes.length - fullLength;
    // Padding needs at most two blocks. Read the other blocks in place.
    const tail = new Uint8Array(remaining < 56 ? 64 : 128);
    tail.set(bytes.subarray(fullLength));
    tail[remaining] = 0x80;
    const padding = new DataView(tail.buffer);
    padding.setUint32(tail.length - 8, Math.floor(bytes.length / 0x20000000));
    padding.setUint32(tail.length - 4, (bytes.length * 8) >>> 0);
    const words = new Uint32Array(64);
    const rotate = (value, count) => (value >>> count) | (value << (32 - count));
    for (let offset = 0; offset < fullLength + tail.length; offset += 64) {
      const view = offset < fullLength ? input : padding;
      const blockOffset = offset < fullLength ? offset : offset - fullLength;
      for (let i = 0; i < 16; i++) words[i] = view.getUint32(blockOffset + i * 4);
      for (let i = 16; i < 64; i++) {
        const x = words[i - 15], y = words[i - 2];
        words[i] = words[i - 16] + (rotate(x, 7) ^ rotate(x, 18) ^ (x >>> 3))
          + words[i - 7] + (rotate(y, 17) ^ rotate(y, 19) ^ (y >>> 10));
      }
      let a = state[0], b = state[1], c = state[2], d = state[3];
      let e = state[4], f = state[5], g = state[6], h = state[7];
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25))
          + ((e & f) ^ (~e & g)) + constants[i] + words[i]) >>> 0;
        const t2 = ((rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22))
          + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      state[0] += a; state[1] += b; state[2] += c; state[3] += d;
      state[4] += e; state[5] += f; state[6] += g; state[7] += h;
    }
    return Array.from(state, (value) => value.toString(16).padStart(8, '0')).join('');
  };

  const configFileSha256 = async (file) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (globalThis.crypto?.subtle) {
      try {
        const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, '0')).join('');
      } catch (_) { /* unavailable Web Crypto: use exact-byte fallback */ }
    }
    return sha256Bytes(bytes);
  };

  const showTextModal = (title, text, filename) => {
    const name = `mi_text_${Date.now()}`;
    document.getElementById(name)?.remove();
    const created = createModal({
      name,
      title,
      maxWidth: '900px',
      showConfirm: false,
      onClose: () => true,
      content: `
        <pre class="mi-text-output" style="box-sizing:border-box;white-space:pre-wrap;
          word-break:break-word;max-height:62vh;overflow:auto;margin:0;padding:12px;
          border-radius:8px;background:#000c;color:#8cff8c;font-size:.66rem;
          line-height:1.5"></pre>
        <div style="display:flex;justify-content:flex-end;margin-top:10px">
          <button class="mi-text-download">下载文本</button>
        </div>`,
    });
    if (!created) throw new Error('无法创建文本窗口');
    created.el.querySelector('.mi-text-output').textContent = text || '（无内容）';
    created.el.querySelector('.mi-text-download').onclick = () =>
      downloadText(filename, text || '');
    showModal(created.id);
  };

  const countIndent = (line) => (/^ */.exec(line)?.[0].length || 0);

  const splitYamlValueAndComment = (raw) => {
    let single = false;
    let double = false;
    for (let i = 0; i < raw.length; i++) {
      const char = raw[i];
      if (single) {
        if (char === "'") {
          if (raw[i + 1] === "'") i++;
          else single = false;
        }
        continue;
      }
      if (double) {
        if (char === '\\') { i++; continue; }
        if (char === '"') double = false;
        continue;
      }
      if (char === "'") { single = true; continue; }
      if (char === '"') { double = true; continue; }
      if (char === '#' && (i === 0 || /\s/.test(raw[i - 1]))) {
        return { value: raw.slice(0, i).trimEnd(), comment: raw.slice(i) };
      }
    }
    return { value: raw.trimEnd(), comment: '' };
  };

  const parseYamlScalar = (raw) => {
    const value = splitYamlValueAndComment(String(raw || '')).value.trim();
    if (!value) return '';
    if (value.startsWith("'") && value.endsWith("'")) {
      return value.slice(1, -1).replace(/''/g, "'");
    }
    if (value.startsWith('"') && value.endsWith('"')) {
      try { return JSON.parse(value); } catch (_) { return value.slice(1, -1); }
    }
    return value;
  };

  const findMainProviderUrl = (configText) => {
    const lines = String(configText || '').split(/\r?\n/);
    let providersIndex = -1;
    let providersIndent = -1;
    let mainIndex = -1;
    let mainIndent = -1;
    const mainBlockLines = [];

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('\t')) throw new Error('配置含 Tab 缩进，无法安全修改');
      if (/^\s*proxy-providers:\s*(?:#.*)?$/.test(lines[i])) {
        providersIndex = i;
        providersIndent = countIndent(lines[i]);
        break;
      }
    }
    if (providersIndex < 0) throw new Error('未找到 proxy-providers');

    for (let i = providersIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim() || /^\s*#/.test(line)) continue;
      const indent = countIndent(line);
      if (indent <= providersIndent) break;
      if (/^\s*main:\s*(?:#.*)?$/.test(line)) {
        mainIndex = i;
        mainIndent = indent;
        break;
      }
    }
    if (mainIndex < 0) throw new Error('未找到 proxy-providers.main');

    for (let i = mainIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim() || /^\s*#/.test(line)) continue;
      const indent = countIndent(line);
      if (indent <= mainIndent) break;
      mainBlockLines.push({ index: i, line, indent });
    }
    if (!mainBlockLines.length) throw new Error('proxy-providers.main 内容为空');

    const directChildIndent = Math.min(...mainBlockLines.map((item) => item.indent));
    const matches = [];
    for (const item of mainBlockLines) {
      if (item.indent !== directChildIndent) continue;
      const match = /^(\s*)url:\s*(.*)$/.exec(item.line);
      if (match) matches.push({ index: item.index, indent: match[1], raw: match[2] });
    }
    if (matches.length !== 1) {
      throw new Error(matches.length ? 'main 同级存在多个 url' : '未找到 main.url');
    }
    return {
      lines,
      index: matches[0].index,
      indent: matches[0].indent,
      currentUrl: parseYamlScalar(matches[0].raw),
      comment: splitYamlValueAndComment(matches[0].raw).comment,
      trailingNewline: /\r?\n$/.test(String(configText || '')),
    };
  };

  const validateSubscriptionUrl = (input) => {
    const value = String(input || '').trim();
    if (!value) throw new Error('请输入订阅链接');
    if (value.length > 4096) throw new Error('订阅链接过长');
    if (/[\u0000-\u001f\u007f\s]/.test(value)) throw new Error('链接不能含空格或控制字符');
    let parsed;
    try { parsed = new URL(value); } catch (_) { throw new Error('订阅链接格式无效'); }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('只允许 HTTP 或 HTTPS 订阅链接');
    }
    if (!parsed.hostname) throw new Error('订阅链接缺少主机名');
    return value;
  };

  const replaceMainProviderUrl = (configText, newUrl) => {
    const location = findMainProviderUrl(configText);
    const quoted = `'${String(newUrl).replace(/'/g, "''")}'`;
    const suffix = location.comment ? ` ${location.comment}` : '';
    location.lines[location.index] = `${location.indent}url: ${quoted}${suffix}`;
    if (location.trailingNewline && location.lines.at(-1) === '') location.lines.pop();
    const output = location.lines.join('\n');
    return location.trailingNewline ? `${output}\n` : output;
  };

  const normalizeControllerIP = (input) => {
    const value = String(input || '').trim().replace(/^\[|\]$/g, '');
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(value)) {
      const parts = value.split('.').map(Number);
      if (parts.every((part) => part <= 255)) return parts.join('.');
    }
    if (value.includes(':') && /^[0-9a-f:]+$/i.test(value)) {
      try { return new URL(`http://[${value}]/`).hostname.replace(/^\[|\]$/g, ''); } catch (_) {}
    }
    throw new Error('请输入有效的 IPv4 或 IPv6 地址，不要包含协议或端口');
  };

  const readControllerSetting = (text) => {
    const lines = String(text).split(/\r?\n/);
    const matches = lines.map((line, index) => ({ index, match: /^\ufeff?external-controller:\s*(.*)$/.exec(line) })).filter((item) => item.match);
    if (matches.length !== 1) throw new Error('配置须有且仅有一个 external-controller 字段');
    const item = matches[0];
    const address = parseYamlScalar(item.match[1]);
    const pos = address.lastIndexOf(':');
    if (pos < 0) throw new Error('现有控制器地址格式无效');
    return { lines, index: item.index, raw: item.match[1], ip: address.slice(0, pos).replace(/^\[|\]$/g, ''), port: address.slice(pos + 1) };
  };

  const replaceControllerSetting = (text, inputIP, inputPort) => {
    const ip = normalizeControllerIP(inputIP);
    const portText = String(inputPort).trim();
    if (!/^\d+$/.test(portText) || Number(portText) < 1 || Number(portText) > 65535) throw new Error('端口应为 1–65535 的整数');
    const setting = readControllerSetting(text);
    const suffix = splitYamlValueAndComment(setting.raw).comment;
    const bom = setting.lines[setting.index].startsWith('\ufeff') ? '\ufeff' : '';
    const address = `${ip.includes(':') ? `[${ip}]` : ip}:${Number(portText)}`;
    setting.lines[setting.index] = `${bom}external-controller: '${address}'${suffix ? ` ${suffix}` : ''}`;
    return setting.lines.join(/\r\n/.test(text) ? '\r\n' : '\n');
  };

  const readProviderSummary = async () => {
    const raw = await runBackend('provider-status', [], 30000);
    let provider;
    try { provider = JSON.parse(raw); }
    catch (_) { throw new Error('控制器返回的订阅状态不是有效 JSON'); }
    if (!Array.isArray(provider?.proxies)) throw new Error('控制器未返回 main 节点列表');
    let count = 0;
    for (const proxy of provider.proxies) {
      if (typeof proxy?.name === 'string' && proxy.name !== 'COMPATIBLE') count++;
    }
    return { count };
  };

  const setXdDockOpen = (open, reload = false) => {
    if (!xdDock) return;
    xdDock.open = Boolean(open);
    xdDock.body.style.display = xdDock.open ? 'block' : 'none';
    xdDock.toggleButton.textContent = xdDock.open ? '收起' : '展开';
    xdDock.toggleButton.setAttribute('aria-expanded', xdDock.open ? 'true' : 'false');
    xdDock.frame.src = xdDock.open ? getXdUrl(reload) : 'about:blank';
  };

  const mountXdDock = () => {
    // A previous failed initialization may have left a panel without handlers.
    // Rebuild it when the main entry has not yet been mounted.
    document.getElementById(XD_DOCK_ID)?.remove();
    const anchor = document.querySelector('.functions-container') ||
      document.querySelector('.actions-buttons')?.parentElement;
    if (!anchor) return;

    const root = document.createElement('div');
    root.id = XD_DOCK_ID;
    root.style.cssText = 'width:100%;margin-top:10px';
    root.innerHTML = `
      <div class="title" style="display:flex;align-items:center;gap:10px;margin:6px 0">
        <strong>MetaCubeXD</strong>
        <button class="btn mi-xd-dock-toggle" type="button" aria-expanded="false">展开</button>
      </div>
      <div class="mi-xd-dock-body" style="display:none;padding:0 8px 8px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 2px 8px">
          <button class="btn mi-xd-dock-refresh" type="button">刷新网页</button>
        </div>
        <div class="mi-xd-dock-frame-wrap" style="position:relative;width:100%;height:72vh;min-height:460px;max-height:88vh;resize:vertical;overflow:hidden;border-radius:8px;background:#111">
          <iframe class="mi-xd-dock-frame" title="MetaCubeXD" src="about:blank" loading="lazy"
            referrerpolicy="no-referrer" allow="clipboard-read; clipboard-write" allowfullscreen
            style="display:block;width:100%;height:100%;border:0;background:#111"></iframe>
        </div>
      </div>`;

    anchor.insertAdjacentElement('afterend', root);
    xdDock = {
      root,
      body: root.querySelector('.mi-xd-dock-body'),
      frame: root.querySelector('.mi-xd-dock-frame'),
      toggleButton: root.querySelector('.mi-xd-dock-toggle'),
      open: false,
    };

    const refreshButton = root.querySelector('.mi-xd-dock-refresh');
    const openDock = async (reload) => {
      const dock = xdDock;
      if (!dock || dock.toggleButton.disabled) return;
      dock.toggleButton.disabled = refreshButton.disabled = true;
      try {
        await refreshControllerPort();
        if (xdDock === dock) setXdDockOpen(true, reload);
      } catch (error) {
        createToast(error.message || String(error), 'red', 6000);
      } finally {
        dock.toggleButton.disabled = refreshButton.disabled = false;
      }
    };
    xdDock.toggleButton.onclick = () => xdDock?.open ? setXdDockOpen(false) : openDock(false);
    refreshButton.onclick = () => openDock(true);
  };

  let globalBusy = false;
  let currentState = {};
  let modalElement = null;

  const setBusy = (busy, label = '') => {
    globalBusy = busy;
    if (!modalElement) return;
    modalElement.querySelectorAll('[data-mi-action]').forEach((button) => {
      button.disabled = busy;
    });
    const tip = modalElement.querySelector('#mi_busy_tip');
    if (tip) {
      tip.style.display = busy ? 'block' : 'none';
      tip.textContent = busy ? (label || '正在执行操作，请稍候……') : '';
    }
  };

  const withBusy = async (label, fn) => {
    if (globalBusy) return;
    setBusy(true, label);
    try {
      return await fn();
    } finally {
      setBusy(false);
    }
  };

  const refreshStatus = async (toast = false, knownOutput = null) => {
    const output = knownOutput ?? await runBackend('status', [], 25000);
    currentState = typeof output === 'string' ? parseKeyValue(output) : { ...output };
    lastBackendState = currentState;
    updateControllerPortFromStatus(currentState);
    const el = modalElement?.querySelector('#mi_status_card');
    if (!el) return;

    const running = currentState.running === '1';
    const installed = currentState.installed === '1';
    const configured = currentState.configured !== '0';
    const boot = currentState.boot === '1';
    const ui = currentState.ui === '1';
    const ipv4 = currentState.ipv4 === '1';
    const ipv6 = currentState.ipv6 === '1';
    el.innerHTML = `
      <div><b>安装：</b>${installed ? '已安装' : '未检测到'}</div>
      <div><b>首次配置：</b>${configured ? '已完成' : '等待填写订阅链接'}</div>
      <div><b>内核：</b>${running ? `🟢 运行中（PID ${escapeHtml(currentState.pid || '?')}）` : '🔴 已停止'}</div>
      <div><b>IPv4 代理：</b>${ipv4 ? '🟢 规则完整' : '🔴 未就绪'}</div>
      <div><b>IPv6 代理：</b>${ipv6 ? currentState.ipv6_listener==='1'?'🟢 规则与监听已确认':'🟠 规则完整，监听待核实' : '🔴 未就绪'}</div>
      <div><b>热点：</b>${escapeHtml(currentState.lan_interface||'未识别')} ${escapeHtml(currentState.lan_network||'')}</div>
      ${currentState.recovery_pending==='1'?'<div>上次配置中断，请先重启服务以恢复旧配置。</div>':''}
      <div><b>版本：</b>${escapeHtml(currentState.version || '未知')}</div>
      <div><b>后端：</b>${escapeHtml(currentState.backend || '未知')}</div>
      <div><b>端口归属：</b>${running ? currentState.ports_verified === '1' ? '🟢 已确认由当前内核监听' : '🔴 未确认，请查看健康检查' : '待启动后验证'}</div>
      <div><b>本机 Mixed：</b>127.0.0.1:${escapeHtml(currentState.mixed_port || '—')}</div>
      <div><b>TProxy：</b>${escapeHtml(currentState.tproxy_port || '—')}　<b>DNS：</b>${escapeHtml(currentState.dns_port || '—')}</div>
      ${currentState.tproxy_listen === '0.0.0.0' ? '<div style="color:#f1b860">沿用 TProxy 监听地址 0.0.0.0。IPv6 转发效果需实测，双栈建议使用 ::。</div>' : ''}
      <div><b>控制器：</b>${escapeHtml(currentState.controller_address || currentState.controller_port || '未知')}</div>
      <div><b>配置：</b>${escapeHtml(currentState.config_name || '未知')}</div>
      <div><b>开机自启：</b>${boot ? '已开启' : '未开启'}</div>
      <div><b>MetaCubeXD：</b>${ui ? '已安装' : '未检测到'}</div>
      <div><b>日志占用：</b>Mihomo ${formatBytes(currentState.log_bytes)}；开机 ${formatBytes(currentState.boot_log_bytes)}</div>`;

    const bootBtn = modalElement.querySelector('#mi_boot_toggle');
    if (bootBtn) {
      bootBtn.textContent = boot ? '关闭开机自启' : '开启开机自启';
      bootBtn.style.background = boot ? 'var(--dark-btn-color-active)' : '';
    }
    if (toast) createToast('状态已刷新', 'green');
  };

  const applyConfigFile = async (file, onProgress = () => {}, refreshCard = true, refreshMain = false, expectedOldHash = '', subscriptionMode = '') => {
    if (!file) return;
    if (file.size <= 0) throw new Error('配置文件为空');
    if (file.size > 3 * 1024 * 1024) throw new Error('配置文件不能超过 3 MB');
    const uploadStarted = Date.now();
    onProgress('正在上传配置……');
    const expectedHash = await configFileSha256(file);
    const uploadName = configFilename().replace('.yaml', `-${++backendCallSequence}.yaml`);
    const uploadedPath = await uploadFileToUfi(file, uploadName);
    const uploadSeconds = ((Date.now() - uploadStarted) / 1000).toFixed(1);
    onProgress(`上传完成（${uploadSeconds} 秒）；正在校验配置、启动 Mihomo、必要时刷新 main 并检查双栈……`);
    const applyStarted = Date.now();
    if (subscriptionMode === 'STAGE_TWO') onProgress('正在直连获取引导节点，随后逐个尝试中转、校验真实节点并应用配置，可能需要几分钟……');
    const option = subscriptionMode || (refreshMain ? 'REFRESH_MAIN' : 'AUTO_REFRESH_MAIN');
    const output = await runBackend('config-apply', [uploadedPath, option, expectedHash, expectedOldHash], subscriptionMode ? 300000 : 240000).catch(async (error) => {
      try { await runShellWithRoot(`rm -f ${shellQuote(uploadedPath)}`, 15000); } catch (_) {}
      throw error;
    });
    const receipt = parseKeyValue(output);
    const reassigned = receipt.ports_changed === '1';
    if (reassigned && receipt.ports_verified !== '1') throw new Error('新端口归属未确认，请查看健康检查。');
    if (subscriptionMode || reassigned) {
      if (receipt.upload_sha256 !== expectedHash || (receipt.subscription_mode || '') !== subscriptionMode ||
          !/^[a-f0-9]{64}$/.test(receipt.config_sha256 || '') || receipt.health_confirmed !== '1') {
        throw new Error('未收到配套后端的订阅校验回执，请刷新确认。');
      }
      const saved = await runBackend('config-read', [], 30000);
      if (await configFileSha256(new File([saved], configFilename())) !== receipt.config_sha256) {
        throw new Error('正式配置与订阅回执不一致，请刷新确认。');
      }
    } else if (receipt.config_sha256 !== expectedHash) {
      throw new Error('后端未确认正式配置与上传文件一致；请确认已配套升级 RC2.7 前后端，勿将此提示视为成功');
    }
    if (reassigned) createToast(`已避开占用端口，Mixed ${Number(receipt.mixed_port)}，TProxy ${Number(receipt.tproxy_port)}，DNS ${Number(receipt.dns_port)}`, 'green', 8000);
    const applySeconds = ((Date.now() - applyStarted) / 1000).toFixed(1);
    if (refreshCard) await refreshStatus(false, { ...currentState, ...receipt });
    else updateControllerPortFromStatus(receipt);
    return { receipt, uploadSeconds, applySeconds };
  };

  const applyEditedConfig = async (original, edited, progress) => {
    const oldHash = await configFileSha256(new File([original], configFilename()));
    return applyConfigFile(new File([edited], configFilename(), { type: 'text/yaml' }), progress, true, false, oldHash);
  };

  const showManagerDialog = (dialog, display = '') => {
    const parent = modalElement;
    const restoreParent = parent && parent.style.display !== 'none';
    if (restoreParent) parent.style.display = 'none';
    showModal(dialog.id);
    // UFI showModal clears inline display; set layout only after it runs.
    if (display) dialog.el.style.display = display;
    return () => closeModal(dialog.id, 300, () => {
      dialog.el.remove();
      if (restoreParent && parent.isConnected) showModal(`#${parent.id}`);
    });
  };

  const openConfigEditor = async () => {
    const original = await runBackend('config-read', [], 30000);
    document.getElementById('mi_config_editor')?.remove();
    let saving = false;
    const dialog = createModal({
      name: 'mi_config_editor', title: '编辑 Mihomo 配置', maxWidth: '1050px', showConfirm: true,
      confirmBtnText: '保存并应用', closeBtnText: '取消',
      onClose: () => { if (!saving) closeEditor(); return false; },
      contentStyle: 'min-height:0;overflow:auto;flex:1',
      content: `<div style="font-size:.66rem;margin-bottom:8px">保存后校验并应用；取消不修改。配置含订阅与密钥，请勿公开分享。</div>
        <textarea class="mi-editor-text" spellcheck="false" autocomplete="off" style="box-sizing:border-box;width:100%;height:55vh;min-height:220px;padding:10px;font-family:monospace;white-space:pre;tab-size:2"></textarea>
        <div class="mi-editor-result" role="status" style="white-space:pre-wrap;font-size:.66rem;margin:8px 0"></div>` });
    if (!dialog) throw new Error('无法创建配置编辑窗口');
    const area = dialog.el.querySelector('.mi-editor-text');
    const save = dialog.el.querySelector('#mi_config_editor_confirm');
    const cancel = dialog.el.querySelector('#mi_config_editor_close');
    const result = dialog.el.querySelector('.mi-editor-result');
    // Reuse the UFI window's buttons, but move their bar into the outer
    // header. Only the content scrolls; there is no duplicate Close footer.
    const header = dialog.el.querySelector('.title');
    const toolbar = cancel.parentElement;
    save.classList.add('mi-editor-save'); cancel.classList.add('mi-editor-cancel');
    toolbar.classList.add('mi-editor-actions');
    toolbar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin:0;flex-shrink:0';
    toolbar.insertBefore(cancel, save);
    header.style.cssText = 'width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;flex-shrink:0';
    header.appendChild(toolbar);
    dialog.el.style.flexDirection = 'column';
    dialog.el.style.maxHeight = '88vh';
    dialog.el.style.overflow = 'hidden';
    area.value = original;
    const initial = area.value;
    const closeEditor = showManagerDialog(dialog, 'flex');
    cancel.onclick = () => { if (!saving) closeEditor(); };
    save.onclick = async () => {
      if (saving || globalBusy) return;
      if (area.value === initial) { closeEditor(); return; }
      saving = true; save.disabled = cancel.disabled = true; area.readOnly = true; setBusy(true, '正在应用编辑后的配置……');
      try {
        await applyEditedConfig(original, area.value, (message) => { result.textContent = message; });
        closeEditor(); createToast('配置已保存并应用', 'green');
      } catch (error) { result.textContent = error.message || String(error); }
      finally { saving = false; save.disabled = cancel.disabled = false; area.readOnly = false; setBusy(false); }
    };
  };

  const openControllerSettings = async () => {
    const original = await runBackend('config-read', [], 30000);
    const setting = readControllerSetting(original);
    document.getElementById('mi_controller_settings_dialog')?.remove();
    let saving = false;
    const dialog = createModal({
      name: 'mi_controller_settings_dialog', title: '设置控制器 IP 与端口', maxWidth: '620px', showConfirm: false,
      onClose: () => { if (!saving) closeSettings(); return false; },
      content: `<div style="font-size:.66rem;line-height:1.7;margin-bottom:10px">只修改 external-controller，不修改密钥。保存会重启 Mihomo。0.0.0.0 / :: 监听所有地址；127.0.0.1 / ::1 仅限设备本地，远程 MetaCubeXD 将不能直连。</div>
        <label>IP <input class="mi-controller-ip" type="text" autocomplete="off" spellcheck="false" style="width:65%"></label>
        <label>端口 <input class="mi-controller-port" type="number" min="1" max="65535" style="width:100px"></label>
        <label style="display:block;margin:8px 0">现有密钥 <input class="mi-controller-secret" readonly type="password" autocomplete="off" placeholder="请在配置中查看" style="width:65%"></label>
        <div style="font-size:.66rem">点入密钥框可查看和复制，离开后隐藏。</div>
        <div class="mi-controller-result" role="status" style="white-space:pre-wrap;font-size:.66rem;margin:10px 0"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn mi-controller-cancel">取消</button><button class="btn mi-controller-save">保存并应用</button></div>` });
    if (!dialog) throw new Error('无法创建控制器设置窗口');
    const ip = dialog.el.querySelector('.mi-controller-ip');
    const port = dialog.el.querySelector('.mi-controller-port');
    const save = dialog.el.querySelector('.mi-controller-save');
    const cancel = dialog.el.querySelector('.mi-controller-cancel');
    const result = dialog.el.querySelector('.mi-controller-result');
    ip.value = setting.ip; port.value = setting.port;
    const secret=dialog.el.querySelector('.mi-controller-secret');
    if(secret) {
      secret.value=original.match(/^secret:\s*['"]?([A-Za-z0-9_.-]+)['"]?[ \t]*(?:#.*)?\r?$/m)?.[1]||'';
      secret.onfocus=()=>{secret.type='text';secret.select();};
      secret.onblur=()=>{secret.type='password';};
    }
    const closeSettings = showManagerDialog(dialog);
    cancel.onclick = () => { if (!saving) closeSettings(); };
    save.onclick = async () => {
      if (saving || globalBusy) return;
      try {
        const edited = replaceControllerSetting(original, ip.value, port.value);
        let previousIP = setting.ip;
        try { previousIP = normalizeControllerIP(setting.ip); } catch (_) {}
        if (normalizeControllerIP(ip.value) === previousIP && Number(port.value) === Number(setting.port)) { closeSettings(); return; }
        saving = true; save.disabled = cancel.disabled = true; setBusy(true, '正在修改控制器设置……');
        await applyEditedConfig(original, edited, (message) => { result.textContent = message; });
        closeSettings(); createToast('控制器 IP 与端口已更新', 'green');
      } catch (error) { result.textContent = error.message || String(error); }
      finally { saving = false; save.disabled = cancel.disabled = false; setBusy(false); }
    };
  };

  const openSubscriptionManager = async () => {
    let initial = await runBackend('config-read', [], 30000);
    const location = findMainProviderUrl(initial);
    let pending = location.currentUrl === '__SUBSCRIPTION_URL__';
    const controller = readControllerSetting(initial);
    let managed = /^# MiCatty:stage2 group /m.test(initial);
    document.getElementById('mi_subscription_dialog')?.remove();
    let saving = false;
    const dialog = createModal({
      name: 'mi_subscription_dialog', title: pending ? '首次配置：填写订阅链接' : '更换订阅链接', maxWidth: '720px', showConfirm: false,
      onClose: () => { if (!saving) closeSubscription(); return false; },
      content: `<div style="font-size:.66rem;margin-bottom:8px">填写 HTTPS 订阅链接。已填写的链接可以直接保存并重新拉取，离开输入框后隐藏。</div>
        <input class="mi-subscription-input" type="url" autocomplete="off" spellcheck="false" placeholder="https://…" style="box-sizing:border-box;width:100%;padding:8px">
        <div style="font-size:.68rem;margin-top:8px">Mixed、TProxy 和 DNS 端口被占用时会自动调整。控制器端口需手动指定。</div>
        <label style="display:block;font-size:.68rem;margin-top:6px">控制器端口 <input class="mi-subscription-control" type="number" min="1" max="65535" step="1" style="width:100px"></label>
        <label style="display:flex;align-items:center;gap:6px;margin:12px 0 4px"><input type="checkbox" class="mi-stage-two">启用二阶段订阅</label>
        <div style="font-size:.68rem;line-height:1.6">仅用于可信机场。先直连获取引导节点，再经节点拉取真实订阅。会添加可见的“订阅更新”组及全局订阅域名和单 IP 规则。取消勾选并保存可移除自动生成的内容。</div>
        <div class="mi-subscription-result" role="status" style="white-space:pre-wrap;font-size:.66rem;margin:10px 0"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn mi-subscription-cancel">取消</button><button class="btn mi-subscription-apply">保存并应用</button></div>` });
    if (!dialog) throw new Error('无法创建订阅窗口');
    const input = dialog.el.querySelector('.mi-subscription-input');
    input.value = pending ? '' : location.currentUrl;
    input.type = 'url';
    input.onfocus = () => { input.type = 'url'; };
    input.onblur = () => { input.type = 'password'; };
    const control = dialog.el.querySelector('.mi-subscription-control');
    control.value = controller.port;
    const two = dialog.el.querySelector('.mi-stage-two');
    two.checked = managed;
    const apply = dialog.el.querySelector('.mi-subscription-apply');
    const cancel = dialog.el.querySelector('.mi-subscription-cancel');
    const result = dialog.el.querySelector('.mi-subscription-result');
    const closeSubscription = showManagerDialog(dialog);
    cancel.onclick = () => { if (!saving) closeSubscription(); };
    apply.onclick = async () => {
      if (saving || globalBusy) return;
      let url = '';
      try {
        url = validateSubscriptionUrl(input.value);
        if (pending && new URL(url).protocol !== 'https:') throw new Error('首次配置只接受 HTTPS 订阅链接');
        if (two.checked && new URL(url).protocol !== 'https:') throw new Error('二阶段订阅只接受 HTTPS 链接');
        const mode = two.checked ? 'STAGE_TWO' : managed ? 'STAGE_CLEAR' : '';
        saving = true; control.disabled = two.disabled = input.disabled = apply.disabled = cancel.disabled = true; setBusy(true, '正在应用订阅……');
        const current = await runBackend('config-read', [], 30000);
        const oldHash = await configFileSha256(new File([current], configFilename()));
        if (current !== initial) throw new Error('配置已变化，请重新打开订阅窗口。');
        let edited = replaceMainProviderUrl(current, url);
        const existing = readControllerSetting(current);
        if (control.value.trim() !== existing.port) {
          edited = replaceControllerSetting(edited, existing.ip || '0.0.0.0', control.value);
        }
        const applied = await applyConfigFile(new File([edited], configFilename(), { type: 'text/yaml' }),
          (message) => { result.textContent = message; }, true, true, oldHash, mode);
        initial = await runBackend('config-read', [], 30000);
        pending = false;
        managed = two.checked;
        const provider = { count: Number(applied.receipt.effective_nodes) || 0 };
        const summary = two.checked ? `二阶段成功，识别 ${applied.receipt.relay_count} 个引导节点、${applied.receipt.rule_count} 条规则，第 ${applied.receipt.relay_attempt} 次中转成功。` : '订阅已更新。';
        result.textContent = summary + `${provider.count ? "main 已加载 "+provider.count+" 个有效节点。" : ""}上传 ${applied.uploadSeconds} 秒，应用 ${applied.applySeconds} 秒。`;
        createToast('订阅已更新，节点已加载', 'green');
      } catch (error) { result.textContent = redactInstallOutput(error.message || String(error), url); }
      finally { saving = false; control.disabled = two.disabled = input.disabled = apply.disabled = cancel.disabled = false; setBusy(false); }
    };
  };

  const bindAction = (selector, label, handler) => {
    const button = modalElement.querySelector(selector);
    if (!button) return;
    button.onclick = () => withBusy(label, async () => {
      try {
        await handler(button);
      } catch (error) {
        console.error(error);
        createToast(error.message || String(error), 'red', 6000);
      }
    });
  };

  const releaseOrder = (a,b) => {
    const numbers = v => {
      const [base,rc] = String(v).toLowerCase().replace(/^v/,'').split('-rc');
      const [major,minor,patch=0] = base.split('.').map(Number);
      return [major,minor,patch,rc===undefined?1:0,...(rc||'').split('.').map(Number)];
    };
    const x=numbers(a), y=numbers(b);
    for(let i=0;i<Math.max(x.length,y.length);i++){
      const diff=(x[i]||0)-(y[i]||0);
      if(diff) return diff;
    }
    return 0;
  };
  const checkUpdates = async (channel,state) => {
    const port = await upgradeProxyPort();
    const fetchText = async (url,limit) => {
      for(const proxy of (Number.isInteger(port) && port>0 && port<=65535 ? [port,0] : [0])){
        const route=proxy ? "--proxy http://127.0.0.1:"+proxy+" --noproxy ''" : "--noproxy '*'";
        const cmd=`'${UPLOAD_ROOT}curl' -q -fsSL --proto '=https' --proto-redir '=https' --max-time 18 --connect-timeout 7 --max-filesize ${limit} ${route} ${shellQuote(url)} && printf '\\n__MI_META_OK__'`;
        const r=await runShellWithRoot(cmd,24000);
        const raw=String(r?.content||'').trim();
        if(r?.success && raw.endsWith('__MI_META_OK__')) return raw.slice(0,-'__MI_META_OK__'.length).trim();
      }
      throw Error('GitHub 未返回完整的发布信息。可重试或选择本地 TAR。');
    };
    const repo='Kiro-Durandal/MihomoForUFI';
    const data=JSON.parse(await fetchText('https://api.github.com/repos/'+repo+'/releases?per_page=12',1048576));
    const candidate=data.filter(r=>!r.draft && (channel==='beta' ? r.prerelease : !r.prerelease) &&
      /^v\d+\.\d+(?:\.\d+)?(?:-rc\d+(?:\.\d+)*)?$/.test(r.tag_name) &&
      ['release-manifest.json','release-manifest.sig'].every(n=>r.assets?.some(a=>a.name===n)))
      .sort((a,b)=>releaseOrder(b.tag_name,a.tag_name))[0];
    if(!candidate) throw Error('该通道最近没有可验证的签名版本。');
    const url='https://github.com/'+repo+'/releases/download/'+candidate.tag_name+'/release-manifest.';
    const raw=await fetchText(url+'json',65536), sig=await fetchText(url+'sig',512);
    const release=HOST.checkManifest(raw,sig);
    if('v'+String(release.version).toLowerCase()!==candidate.tag_name || release.channel!==channel) throw Error('标签与签名清单不一致');
    if (releaseOrder(release.version,PLUGIN_VERSION)<0 || (state.backend && releaseOrder(release.backend,state.backend)<0)) throw Error('此通道版本更早，已阻止降级。');
    validateReleaseManifest(release);
    HOST.release=release;
    return release;
  };
  const refreshFrontend = async (release) => {
    const pkg={...release.frontend,url:new URL('frontend.js',release.package.url).href};
    const path=String((await runShellWithRoot('mktemp /data/local/tmp/micatty-ui.XXXXXX',10000))?.content||'').trim();
    if(!/^\/data\/local\/tmp\/micatty-ui\.[a-zA-Z0-9]+$/.test(path)) throw Error('创建前端临时文件失败');
    try{
      await downloadRelease(pkg,path,await upgradeProxyPort(),()=>{});
      const file=await runShellWithRoot('cat '+shellQuote(path),15000);
      if(!file?.success) throw Error('无法读取新前端');
      const ui=HOST.checkUI(String(file.content||''));
      if(ui.backend!==release.backend || ui.version!==release.version || ui.revision!==pkg.revision) throw Error('前端版本不匹配');
      await runBackend('frontend-apply',[path,pkg.sha256],20000);
    } finally { await runShellWithRoot('rm -f '+shellQuote(path),10000).catch(()=>{}); }
  };
  const openInstaller = async (target=HOST.release, notice='') => {
    const upgrading = await hasCompleteInstall();
    const state = lastBackendState || {};
    const release = validateReleaseManifest(target);
    const same = upgrading && state.backend===release.backend;
    const older = upgrading && (releaseOrder(release.backend,state.backend)<0 ||
      (same && release.frontend.revision<Number(state.ui_revision || 0)));
    const damaged = state.installed==='damaged';
    const current = coreVersion(state.version);
    const name = 'mi_mihomo_installer_v26_rc27';
    const action = same || damaged ? '修复' : upgrading ? '升级' : '安装';
    const recommended = upgrading && recommendCore(state.version, release.core);
    document.getElementById(name)?.remove();
    let installing = false, cancelled=false;
    const parent=document.getElementById(MODAL_NAME);
    const restoreParent=parent && parent.style.display!=='none';
    const created = createModal({
      name, title: `MiCatty · ${upgrading || damaged ? '版本管理' : '首次安装'}`, maxWidth: '560px',
      showConfirm: false, onClose: () => {
        if(installing) return false;
        if(restoreParent && parent.isConnected) showModal('#'+MODAL_NAME);
        return true;
      },
      content: `
        <div style="font-size:.74rem;line-height:1.7">
          <div>管理器　${upgrading ? escapeHtml(state.backend || '旧版本') + ' → ' : ''}${release.version} · 前端 r${release.frontend.revision}</div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0">
            <select class="mi-install-channel" aria-label="发布通道"><option value="beta">Beta</option><option value="stable">稳定版</option></select>
            <button type="button" class="mi-install-check">检查更新</button>
            ${same ? '<button type="button" class="mi-install-ui">单独更新前端</button>' : ''}
            ${state.rollback==='1' && state.backend===BACKEND_VERSION ? '<button type="button" class="mi-install-back">回退上一版本</button>' : ''}
            ${upgrading ? '<button type="button" class="mi-install-backup">下载配置备份</button>' : ''}
          </div>
          ${!upgrading && !damaged ? '<label><input class="mi-install-random" type="checkbox" checked>生成随机控制器密钥，可在控制器设置中查看</label>' : ''}
          ${upgrading && state.backend===BACKEND_VERSION ? `<details style="margin:6px 0"><summary>热点接口　${escapeHtml(state.lan_interface||'未识别')} ${escapeHtml(state.lan_network||'')} · ${state.lan_manual==='1'?'手动':'自动'}</summary>
            <input class="mi-install-iface" placeholder="接口，如 br0" style="width:28%">
            <input class="mi-install-network" placeholder="网段，如 192.168.0.0/24" style="width:52%">
            <button class="mi-install-lan" type="button">保存热点设置</button>
            <div>两项留空恢复自动识别，重启服务后生效。</div></details>` : ''}
          <div class="mi-install-core"></div>
          <div class="mi-install-size" style="font-weight:600"></div>
          ${upgrading ? `<label style="display:flex;align-items:center;gap:6px;margin-top:8px">
            <input class="mi-install-update-core" type="checkbox" ${recommended ? 'checked' : ''}>
            同时安装 Mihomo ${release.core}${recommended ? '（推荐）' : ''}</label>` : ''}
          <div style="font-size:.66rem;opacity:.8;margin:8px 0">
            ${upgrading ? '保留现有配置，升级期间网络可能短暂中断。' : '安装后填写订阅，成功应用后启动代理并开启自启。'}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button class="mi-install-github" type="button">一键${action} · GitHub</button>
          <button class="mi-install-local" type="button">选择本地 TAR</button>
          <button class="mi-install-cancel" type="button" hidden>取消下载</button>
          <input class="mi-install-files" type="file" accept=".tar,application/x-tar,application/octet-stream" style="display:none">
        </div>
        <div class="mi-install-filename" style="font-size:.62rem;opacity:.78;overflow-wrap:anywhere;margin-top:8px"></div>
        <progress hidden class="mi-install-progress" aria-label="安装包下载进度" max="100" style="width:100%;margin-top:10px"></progress>
        <pre class="mi-install-output" role="status" style="display:none;box-sizing:border-box;white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;margin-top:10px;padding:10px;border-radius:8px;background:#111;color:#ddd;font-size:.64rem"></pre>`,
    });
    if (!created) throw new Error('无法创建安装窗口');
    const find = (key) => created.el.querySelector('.mi-install-' + key);
    const githubButton = find('github'), localButton = find('local'), filesInput = find('files');
    const updateCoreBox = find('update-core'), output = find('output'), bar = find('progress');
    const selection = () => selectInstallPackage(release, upgrading && !updateCoreBox?.checked);
    const renderPlan = () => {
      const pkg = selection().package;
      const old = current ? 'v' + current : '版本未知';
      const replace = Boolean(updateCoreBox?.checked);
      find('core').textContent = '内核　' + (!upgrading ? release.core : replace ? old + ' → ' + release.core : old + '（保留）');
      find('size').textContent = (upgrading && !replace ? '轻量升级包' : '完整安装包') + ' · ' + formatBytes(pkg.bytes);
      find('filename').textContent = '离线只需选择 ' + pkg.name;
      output.style.display = 'none';
    };
    if (updateCoreBox) updateCoreBox.onchange = renderPlan;
    renderPlan();
    const setInstalling = (value, message = '') => {
      installing = value;
      githubButton.disabled = localButton.disabled = filesInput.disabled = value || older || damaged;
      for(const id of ['check','channel','ui','back','backup','lan','iface','network','random']) if(find(id)) find(id).disabled=value;
      if (find('ui') && release.frontend.revision<Number(state.ui_revision)) find('ui').disabled=true;
      if(!value) find('cancel').hidden=true;
      if (updateCoreBox) updateCoreBox.disabled = value;
      bar.hidden = true;
      if (message) {
        output.style.display = 'block';
        output.textContent = message;
      }
    };
    find('channel').value=release.channel;
    setInstalling(false,damaged ? '检测到残留目录，后端文件缺失。请先检查现有安装目录，已阻止覆盖。' :
      older ? '入口内置包较旧，请先检查更新。' : notice);
    find('check').onclick=async()=>{
      if(installing) return;
      setInstalling(true,'正在从 GitHub 检查签名版本……');
      try{
        const next=await checkUpdates(find('channel').value,state);
        setInstalling(false);
        created.el.remove();
        if(restoreParent) parent.style.display='';
        await openInstaller(next,'发布清单签名已验证。'+(next.backend===state.backend?'管理器已是此版本，可修复或更新前端。':'请核对目标版本后安装。'));
      }catch(e){setInstalling(false,e.message);}
    };
    if(find('lan')){
      if(state.lan_manual==='1'){
        find('iface').value=state.lan_interface||'';
        find('network').value=state.lan_network||'';
      }
      find('lan').onclick=async()=>{
        const iface=find('iface').value.trim(), net=find('network').value.trim();
        if(installing) return;
        setInstalling(true,'正在确认设备地址……');
        try{
          const args=!iface&&!net ? ['auto'] : [iface,net];
          if(args.length===2 && (!/^[a-zA-Z0-9_.:-]{1,15}$/.test(iface) || !/^[0-9.]+\/[0-9]{1,2}$/.test(net))) throw Error('请同时填写接口名和网段');
          setInstalling(false,await runBackend('hotspot-set',args,15000));
        }catch(e){setInstalling(false,e.message);}
      };
    }
    if(find('backup')) find('backup').onclick=async()=>{
      if(installing || !confirm('配置可能含有订阅链接和密钥，确定下载吗？')) return;
      setInstalling(true,'正在读取配置……');
      try{ downloadText(configFilename(),await runBackend('config-read',[],30000),'text/yaml;charset=utf-8'); setInstalling(false,'已下载配置备份。'); }
      catch(e){setInstalling(false,e.message);}
    };
    for (const op of ['back','ui']) if(find(op)) find(op).onclick=async()=>{
      if(installing || (op==='back' && !confirm('回退到上次升级前的程序并保留当前配置，服务可能中断。确定继续吗？'))) return;
      setInstalling(true,'正在应用更改……');
      try{
        if(op==='ui') await refreshFrontend(release);
        else await runBackend('rollback',[],180000);
        setInstalling(false,'操作完成，请刷新页面。');
        window.location.reload();
      }catch(e){setInstalling(false,redactInstallOutput(e.message));}
    };
    find('cancel').onclick=()=>{cancelled=true;find('cancel').hidden=true;output.textContent='正在取消，当前传输结束后清理临时文件。';};
    const install = async (packageFile) => {
      if (installing) return;
      if(older || damaged) return;
      cancelled=false;
      const updateCore = Boolean(updateCoreBox?.checked);
      let manifest = selection();
      if (packageFile && upgrading && !updateCore && packageFile.name === release.package.name) manifest = release;
      if (packageFile && packageFile.name !== manifest.package.name) {
        setInstalling(false, `请选择 ${manifest.package.name}。${updateCore ? '仅升级管理组件时可取消换核。' : ''}`);
        return;
      }
      setInstalling(true, '正在获取、校验并执行安装包，请勿关闭 UFI-Tools……');
      const started = Date.now();
      try {
        const text = await runReleaseInstaller(manifest, packageFile, (message, percent) => {
          if(cancelled) return;
          find('cancel').hidden=!!packageFile || !Number.isFinite(percent) || percent>=100;
          bar.hidden = !Number.isFinite(percent);
          if (!bar.hidden) bar.value = percent;
          output.textContent = `${message}\n请勿关闭窗口。`;
        }, updateCore, upgrading && !packageFile ? await upgradeProxyPort() : 0, () => cancelled, !!find("random")?.checked);
        const safeText = redactInstallOutput(text);
        output.textContent = `${safeText || '安装命令已完成。'}\n总耗时 ${((Date.now() - started) / 1000).toFixed(1)} 秒。`;
        const installed = await ensureBackend();
        if (installed.state.installed!=='1' || installed.state.backend!==release.backend) {
          throw new Error(`安装脚本返回成功，但未检测到 ${release.backend} 后端。\n\n安装输出：\n${safeText || '设备未返回安装输出'}`);
        }
        const waitingForSubscription = installed.state.configured === '0';
        createToast(waitingForSubscription ? '后端已就绪，请填写订阅链接'
          : `MiCatty ${release.version} 安装完成`, 'green', 7000);
        setInstalling(false);
        closeModal(created.id);
        if (!installed.ready || HOST.revision!==release.frontend.revision) {
          if(await HOST.useLocal(installed.state)) return;
          if(!installed.ready) throw Error('设备前端未加载，请刷新后打开版本管理。');
        }
        await openManager(installed.output);
        if (waitingForSubscription) await openSubscriptionManager();
      } catch (error) {
        const message = String(error.message || error);
        const safeMessage = redactInstallOutput(message);
        console.error(safeMessage);
        output.textContent = `${safeMessage}\n已耗时 ${((Date.now() - started) / 1000).toFixed(1)} 秒。`;
        createToast(safeMessage.split('\n')[0], 'red', 8000);
      } finally {
        setInstalling(false);
      }
    };

    githubButton.onclick = () => install(null);
    localButton.onclick = () => { if (!installing) filesInput.click(); };
    filesInput.onchange = () => {
      const file = filesInput.files?.[0];
      filesInput.value = '';
      if (file && !installing) return install(file);
    };
    if(restoreParent) parent.style.display='none';
    showModal(created.id);
  };

  const openManager = async (knownStatus = null) => {
    document.getElementById(MODAL_NAME)?.remove();
    const created = createModal({
      name: MODAL_NAME,
      title: `Mihomo 设备管理 ${PLUGIN_VERSION}`,
      maxWidth: '980px',
      showConfirm: false,
      onClose: () => true,
      contentStyle: 'max-height:76vh;overflow:auto',
      content: `
        <div id="mi_busy_tip" style="display:none;padding:8px;margin-bottom:8px;border-radius:8px;background:rgba(255,180,0,.15);font-size:.68rem"></div>
        <div id="mi_status_card" style="padding:10px;border-radius:9px;background:rgba(127,127,127,.12);font-size:.7rem;line-height:1.75">读取状态中……</div>
        <div style="font-size:.63rem;opacity:.72;margin:8px 0 12px">无自动轮询；仅在点击按钮时执行 Root 命令。写操作由后端全局锁串行处理。</div>

        <div class="title" style="font-size:.78rem;margin:8px 0">服务与状态</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_refresh" data-mi-action>刷新状态</button>
          <button id="mi_health" data-mi-action>健康检查</button>
          <button id="mi_stop" data-mi-action>停止</button>
          <button id="mi_restart" data-mi-action>重启</button>
          <button id="mi_boot_toggle" data-mi-action>开机自启</button>
        </div>

        <div class="title" style="font-size:.78rem;margin:14px 0 8px">配置管理</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_versions" data-mi-action>版本管理</button>
          <button id="mi_config_download" data-mi-action>下载配置备份</button>
          <button id="mi_config_upload" data-mi-action>上传并应用配置</button>
          <button id="mi_config_edit" data-mi-action>编辑配置</button>
          <button id="mi_subscription" data-mi-action>更换订阅链接</button>
          <input id="mi_config_input" type="file" accept=".yaml,.yml,text/yaml,text/plain" style="display:none">
        </div>
        <div id="mi_config_timing" role="status" style="font-size:.62rem;opacity:.75;line-height:1.6;margin-top:6px"></div>

        <div class="title" style="font-size:.78rem;margin:14px 0 8px">日志</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_boot_log" data-mi-action>开机日志</button>
          <button id="mi_mihomo_log" data-mi-action>Mihomo 日志</button>
        </div>
        <div style="font-size:.6rem;opacity:.72;margin-top:7px">Mihomo 日志是原始日志，可能包含节点名称或地址；请勿公开分享原始日志。</div>

        <div class="title" style="font-size:.78rem;margin:14px 0 8px">MetaCubeXD</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_controller_settings" data-mi-action>设置控制器 IP 与端口</button>
        </div>
        <div style="font-size:.6rem;opacity:.66;margin-top:7px">常驻面板位于 UFI-Tools 主页面，和 TTYD 一样可随时展开，无需重复打开设备管理窗口。</div>
        <div class="title" style="font-size:.78rem;margin:14px 0 8px;color:#ff6b6b">危险操作</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_uninstall" data-mi-action style="background:#a52a2a;color:#fff">彻底卸载后端</button>
        </div>
        <div style="font-size:.6rem;opacity:.72;margin-top:7px">永久删除后端、配置、节点缓存、日志与备份；UFI-Tools 中的前端 JS 需手动删除。</div>`,
    });
    if (!created) throw new Error('无法创建设备管理窗口');
    modalElement = created.el;

    bindAction('#mi_refresh', '正在刷新状态……', async () => refreshStatus(true));
    bindAction('#mi_health', '正在执行健康检查……', async () => {
      const text = await runBackend('health', [], 45000);
      showTextModal('Mihomo 健康检查', text, `mi-health-${Date.now()}.txt`);
    });
    bindAction('#mi_stop', '正在停止 Mihomo……', async () => {
      if (!confirm('确定停止 Mihomo 并移除 IPv4/IPv6 TProxy 规则吗？')) return;
      const text = await runBackend('stop', [], 150000);
      await refreshStatus();
      createToast(text.trim() || 'Mihomo 已停止', 'green');
    });
    bindAction('#mi_restart', '正在重启 Mihomo……', async () => {
      if (!confirm('确定重启 Mihomo 吗？网络会短暂中断。')) return;
      const text = await runBackend('restart', [], 210000);
      await refreshStatus();
      createToast(text.trim() || 'Mihomo 已重启', 'green', 5000);
    });
    bindAction('#mi_boot_toggle', '正在修改开机自启……', async () => {
      const enabled = currentState.boot === '1';
      const text = await runBackend(enabled ? 'boot-disable' : 'boot-enable', [], 45000);
      await refreshStatus();
      createToast(text.trim(), 'green');
    });
    bindAction('#mi_versions', '正在核对版本……', async () => {
      await ensureBackend();
      await openInstaller();
    });
    bindAction('#mi_config_download', '正在读取配置……', async () => {
      if (!confirm('完整配置可能包含订阅地址、节点信息和控制器密钥。确定下载到当前设备吗？')) return;
      const text = await runBackend('config-read', [], 30000);
      downloadText(configFilename(), text, 'text/yaml;charset=utf-8');
      createToast('配置已下载', 'green');
    });
    bindAction('#mi_subscription', '正在读取订阅配置……', openSubscriptionManager);
    bindAction('#mi_config_edit', '正在读取配置……', openConfigEditor);
    bindAction('#mi_controller_settings', '正在读取控制器设置……', openControllerSettings);
    bindAction('#mi_boot_log', '正在读取开机日志……', async () => {
      const text = await runBackend('boot-log', [], 30000);
      showTextModal('Mihomo 开机日志', text, `mi-boot-${Date.now()}.txt`);
    });
    bindAction('#mi_mihomo_log', '正在读取 Mihomo 日志……', async () => {
      const text = await runBackend('mihomo-log', [], 30000);
      showTextModal('Mihomo 日志', text, `mi-mihomo-log-${Date.now()}.txt`);
    });
    bindAction('#mi_uninstall', '正在彻底卸载 Mihomo……', async () => {
      if (!confirm('确定彻底卸载吗？\n\n这会立即停止 Mihomo，清除 IPv4/IPv6 TProxy 与开机自启，并永久删除所有后端配置、节点缓存、日志和备份。\n\n此操作不可恢复。')) return;
      const text = await runBackend('uninstall', ['PURGE'], 180000);
      xdDock?.root?.remove();
      xdDock = null;
      closeModal(created.id);
      document.getElementById(BUTTON_ID)?.remove();
      createToast(text.trim() || 'Mihomo 后端已彻底卸载；请再手动删除 UFI-Tools 中的前端 JS。', 'green', 9000);
    });

    const configInput = modalElement.querySelector('#mi_config_input');
    modalElement.querySelector('#mi_config_upload').onclick = () => {
      if (!globalBusy) configInput.click();
    };
    configInput.onchange = async () => {
      const file = configInput.files?.[0];
      const timingLine = modalElement.querySelector('#mi_config_timing');
      configInput.value = '';
      if (!file) return;
      if (!confirm(`确定校验并应用“${file.name}”吗？网络会短暂中断。`)) return;
      if (timingLine) timingLine.textContent = '正在应用配置……';
      await withBusy('正在上传、校验并应用配置……', async () => {
        try {
          const applied = await applyConfigFile(file);
          const mainSynced = applied.receipt.main_refreshed === '1';
          if (timingLine) timingLine.textContent = `配置已应用（${applied.receipt.apply_mode === 'reload' ? '热加载' : '重启'}）；上传 ${applied.uploadSeconds} 秒，应用 ${applied.applySeconds} 秒。`;
          createToast(`配置已应用${mainSynced ? '，main 已同步' : ''}（上传 ${applied.uploadSeconds} 秒，应用 ${applied.applySeconds} 秒）`, 'green', 6000);
        } catch (error) {
          const message = error.message || String(error);
          const reason = message.split(/\r?\n/).reverse().find((line) => line.startsWith('ERROR:')) || message;
          if (timingLine) timingLine.textContent = `本次应用未成功确认：${reason.slice(0, 800)}`;
          createToast(error.message || String(error), 'red', 7000);
        }
      });
    };

    showModal(created.id);
    await refreshStatus(false, knownStatus);
  };

  const actionsContainer = await findActionsContainer();
  if (!actionsContainer) {
    createToast('未找到 UFI-Tools 操作按钮区，插件未加载。', 'red');
    return;
  }

  // Recheck after the DOM wait, so concurrent script injections do not add
  // duplicate buttons. Mount the essential entry before the optional panel.
  const mountedButton = document.getElementById(BUTTON_ID);
  if (mountedButton) {
    mountedButton.textContent = BUTTON_LABEL;
    return;
  }

  const mainButton = document.createElement('button');
  mainButton.id = BUTTON_ID;
  mainButton.type = 'button';
  mainButton.classList.add('btn');
  mainButton.textContent = BUTTON_LABEL;
  mainButton.onclick = async () => {
    if(mainButton.disabled) return;
    mainButton.disabled=true;
    try {
      if (!(await rootEnabled())) {
        createToast('请先在 UFI-Tools 中启用高级功能', 'red', 5000);
        return;
      }
      const installed = await ensureBackend();
      if (await HOST.useLocal?.(installed.state)) return;
      if (!installed.ready) {
        await openInstaller();
        return;
      }
      await openManager(installed.output);
    } catch (error) {
      console.error(error);
      createToast(error.message || String(error), 'red', 7000);
    } finally { mainButton.disabled=false; }
  };
  actionsContainer.appendChild(mainButton);
  try {
    mountXdDock();
  } catch (error) {
    document.getElementById(XD_DOCK_ID)?.remove();
    xdDock = null;
    console.error('MiCatty: MetaCubeXD 面板初始化失败', error);
    createToast('MetaCubeXD 面板未加载；MiCatty 管理入口仍可使用。', 'red', 6000);
  }
})
  ;
  const bytes = s => Uint8Array.from(s.match(/../g), h => parseInt(h,16));
  const verify = (kind,raw,sig) => {
    if (!/^[0-9a-f]{128}$/.test(sig) || !module.exports.sign.detached.verify(
      new TextEncoder().encode('MiCatty/'+kind+'/1\n'+raw),bytes(sig),bytes(publicKey)
    )) throw Error('MiCatty 签名校验未通过');
  };
  const checkUI = text => {
    const raw = text.replace(/\r\n/g,'\n').trim();
    const m = /^\/\/ MiCatty-UI (([a-zA-Z0-9.-]+) ([a-z0-9.-]+) ([1-9]\d{0,8})) ([a-f0-9]{128})\n/.exec(raw);
    if (!m) throw Error('前端格式不完整');
    const src = raw.slice(m[0].length);
    verify('frontend',m[1]+'\n'+src,m[5]);
    return {src,version:m[2],backend:m[3],revision:Number(m[4])};
  };
  const checkManifest = (text,signature) => {
    const raw=text.replace(/\r\n/g,'\n').trim();
    verify('manifest',raw,signature.trim());
    const m=JSON.parse(raw);
    if (m.loader !== 1) throw Error('新版需要重新导入 MiCatty.js');
    return m;
  };
  const buttonId='mi_mihomo_manager_btn_v26';
  const detach=()=>[buttonId,'mi_mihomo_xd_dock_v26','mi_mihomo_manager_v26'].forEach(id=>document.getElementById(id)?.remove());
  let loading=false;
  const host = {pin,release:pin,checkManifest,checkUI,active:pin.backend,revision:pin.frontend.revision,
    async useLocal(state){
      if (!state.ui_revision || loading || state.installed!=='1') return false;
      loading=true;
      let replaced=false;
      try {
        const reply=await runShellWithRoot('cat /data/f50-mihomo/scripts/frontend.js',15000);
        if(!reply?.success) throw Error('设备读取失败');
        const ui=checkUI(String(reply.content||''));
        if(ui.backend!==state.backend || String(ui.revision)!==state.ui_revision) throw Error('前后端版本不匹配');
        if(ui.backend===host.active && ui.revision===host.revision) return false;
        if(ui.backend===pin.backend && ui.revision<pin.frontend.revision) throw Error('设备前端版本过低');
        const factory=new Function('return (\n'+ui.src+'\n)')();
        if(typeof factory!=='function') throw Error('无法加载设备前端');
        detach();
        replaced=true;
        host.active=ui.backend;
        host.revision=ui.revision;
        await factory(host);
        await document.getElementById(buttonId).onclick();
        return true;
      } catch(err) {
        createToast('设备前端不可用，已使用内置界面。'+err.message,'orange',6000);
        if(replaced || host.active!==pin.backend || host.revision!==pin.frontend.revision){
          detach();
          host.active=pin.backend;
          host.revision=pin.frontend.revision;
          await builtin(host);
          await document.getElementById(buttonId).onclick();
          return true;
        }
        return false;
      } finally { loading=false; }
    }
  };
  await builtin(host);
})();
//</script>
