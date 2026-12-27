const SPOTS={
  civic:[
    ['Rowes Wharf','Atlantic Avenue',535,372,100],
    ['Harbor Towers','East India Row',548,240,85],
    ['Aquarium','Central Wharf',588,85,75],
    ['Columbus Park','Atlantic Avenue',430,-100,110],
    ['The Greenway','Congress Street',272,650,75],
    ['The Greenway','Pearl Street',335,585,50],
    ['Waterfront','Atlantic Avenue',440,215,200],
    ['Financial District','High Street',320,455,150],
  ],
};
export const spotName=(key,x,z)=>SPOTS[key]?.find(([,,sx,sz,r])=>Math.hypot(x-sx,z-sz)<r);
