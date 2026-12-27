const A=Astronomy,AU=149597870.7,c=299792.458,ly=c*31557600,D=Math.PI/180,day=86400000
function flight(k,v){return [k/v,k/v*Math.sqrt(1-(v/c)**2)]}
// name, diameter, mass, gravity, representative temperature K, period days, tilt, rotation hours, colour
const bodies=[
['Sun',1391400,1.989e30,274,5772,0,7.25,609,'ffb540'],
['Mercury',4879,3.3e23,3.7,440,88,.034,1408,'bfa895'],
['Venus',12104,4.87e24,8.87,737,224.7,177.4,5832,'ffa753'],
['Earth',12742,5.972e24,9.81,288,365.256,23.44,23.934,'378aff'],
['Mars',6779,6.42e23,3.71,210,687,25.2,24.62,'ed6943'],
['Jupiter',139820,1.898e27,24.79,165,4333,3.1,9.93,'ebb789'],
['Saturn',116460,5.68e26,10.44,134,10759,26.7,10.7,'f3ce90'],
['Uranus',50724,8.68e25,8.69,76,30687,97.8,17.24,'79e0ed'],
['Neptune',49244,1.02e26,11.15,72,60190,28.3,16.11,'516fff'],
['Pluto',2377,1.303e22,.62,44,90560,122.5,153,'c4a58b'],
['Moon',3475,7.35e22,1.62,250,27.32,6.68,655.7,'bbbcc2'],
['Io',3643,8.93e22,1.8,110,1.769,null,42.46,'ffd678'],
['Europa',3122,4.8e22,1.31,102,3.551,null,85.2,'ead4af'],
['Ganymede',5268,1.48e23,1.43,110,7.155,null,171.7,'ada699'],
['Callisto',4821,1.08e23,1.24,134,16.69,null,400.5,'928377']]
const near=[
['Sun',0,0,0,-26.74,'G2V',5772,1,1],
['Proxima Centauri',217.43,-62.68,4.246,11.13,'M5.5V',3042,.0017,.154,'Proxima b · α Cen ABC'],
['α Centauri A',219.9,-60.83,4.37,-.01,'G2V',5790,1.52,1.22,'α Cen ABC'],
['Barnard',269.45,4.69,5.96,9.54,'M4V',3200,.0035,.19,'Barnard b'],
['Sirius A',101.29,-16.72,8.6,-1.46,'A1V',9940,25.4,1.71,'Sirius AB'],
['ε Eridani',53.23,-9.46,10.5,3.73,'K2V',5084,.34,.74,'ε Eridani b'],
['61 Cygni A',316.72,38.75,11.4,5.21,'K5V',4400,.15,.67,'61 Cygni AB'],
['Procyon A',114.83,5.22,11.46,.34,'F5IV–V',6530,6.9,2.05,'Procyon AB'],
['τ Ceti',26.02,-15.94,11.91,3.5,'G8V',5344,.52,.79]]
function position(i,t){
 let v=i<11?A.HelioVector(bodies[i][0],t):A.HelioVector('Jupiter',t)
 if(i>10){let m=A.JupiterMoons(t)[['io','europa','ganymede','callisto'][i-11]]
 for(let k of ['x','y','z'])v[k]+=m[k]}
 return A.Ecliptic(v).vec
}
function horizontal(i,t,o){let q=A.Equator(bodies[i][0],t,o,true,true);return A.Horizon(t,o,q.ra,q.dec,'normal')}
function eclipse(o){let a=A.SearchLocalSolarEclipse(new Date('2027-08-01'),o);return a.peak.time.date.toISOString().startsWith('2027-08-02')?a:null}
