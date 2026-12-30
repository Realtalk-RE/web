export function photoSrc(market, width = 1600) {
	if (market.photo.url) return market.photo.url;
	return `https://images.unsplash.com/photo-${market.photo.id}?auto=format&fit=crop&q=70&w=${width}`;
}

export const cityPhotos = {
	BHM: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Birmingham%2C_Alabama.jpg/1920px-Birmingham%2C_Alabama.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Birmingham,_Alabama.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Birmingham,_Alabama.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	HSV: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Huntsville_Art_Museum_-_front_fa%C3%A7ade_and_stairs_2023.jpg/1920px-Huntsville_Art_Museum_-_front_fa%C3%A7ade_and_stairs_2023.jpg',
		credit: 'American Diabetio',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Huntsville_Art_Museum_-_front_fa%C3%A7ade_and_stairs_2023.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Huntsville_Art_Museum_-_front_fa%C3%A7ade_and_stairs_2023.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	MGM: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Aerial_view_of_Montgomery%2C_Alabama_LCCN2011646683.jpg/1920px-Aerial_view_of_Montgomery%2C_Alabama_LCCN2011646683.jpg',
		credit: 'Carol M. Highsmith',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Montgomery,_Alabama_LCCN2011646683.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Montgomery,_Alabama_LCCN2011646683.jpg',
		source: 'Wikimedia Commons',
		license: 'Public domain'
	},
	MOB: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Mobile%2C_Alabama_skyline.jpg/1920px-Mobile%2C_Alabama_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Mobile,_Alabama_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mobile,_Alabama_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	ANC: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Anchorage_on_an_April_evening.jpg/1920px-Anchorage_on_an_April_evening.jpg',
		credit: 'Frank K. from Anchorage, Alaska, USA',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Anchorage_on_an_April_evening.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Anchorage_on_an_April_evening.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	TUS: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/View_of_Tucson_from_Sentinel_Peak_2.jpg/1920px-View_of_Tucson_from_Sentinel_Peak_2.jpg',
		credit: 'John Diebolt',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:View_of_Tucson_from_Sentinel_Peak_2.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:View_of_Tucson_from_Sentinel_Peak_2.jpg',
		source: 'Wikimedia Commons',
		license: 'Public domain'
	},
	LIT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Little_Rock%2C_Arkansas_skyline.jpg/1920px-Little_Rock%2C_Arkansas_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Little_Rock,_Arkansas_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Little_Rock,_Arkansas_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	XNA: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Downtown_Fayetteville_from_Old_Main_001.jpg/1920px-Downtown_Fayetteville_from_Old_Main_001.jpg',
		credit: 'Brandonrush',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Fayetteville_from_Old_Main_001.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Fayetteville_from_Old_Main_001.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	LAX: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Hollywood_sign_%288485145044%29.jpg/1920px-Hollywood_sign_%288485145044%29.jpg',
		credit: 'Gnaphron',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Hollywood_sign_(8485145044).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hollywood_sign_(8485145044).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 2.0'
	},
	SAN: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/e/ea/La_Jolla_Shores_view_%28cropped%29.jpg_unscaled',
		credit: 'Dirk Hansen',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:La_Jolla_Shores_view_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:La_Jolla_Shores_view_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	SFO: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Zeppelin-ride-020100925-195_%285029394846%29.jpg/1920px-Zeppelin-ride-020100925-195_%285029394846%29.jpg',
		credit: 'Craig Howell from San Carlos, CA, USA',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Zeppelin-ride-020100925-195_(5029394846).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Zeppelin-ride-020100925-195_(5029394846).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	SJC: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Valencia_Hotel%2C_Santana_Row_%28cropped%29.jpg/1920px-Valencia_Hotel%2C_Santana_Row_%28cropped%29.jpg',
		credit: 'Payton Chung',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Valencia_Hotel,_Santana_Row_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Valencia_Hotel,_Santana_Row_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	SMF: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Sacramento%2C_CA_skyline_%28cropped%29.jpg/1920px-Sacramento%2C_CA_skyline_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Sacramento,_CA_skyline_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sacramento,_CA_skyline_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	RIV: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Mission_Inn%27s_main_interior_courtyard.jpg/1920px-Mission_Inn%27s_main_interior_courtyard.jpg',
		credit: 'Aaron Guzman',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Mission_Inn%27s_main_interior_courtyard.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Mission_Inn%27s_main_interior_courtyard.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	BFL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/2009-0726-CA-Bakersfield-FoxTheater_%28cropped%29.jpg/1920px-2009-0726-CA-Bakersfield-FoxTheater_%28cropped%29.jpg',
		credit: "Bobak Ha'Eri",
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:2009-0726-CA-Bakersfield-FoxTheater_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:2009-0726-CA-Bakersfield-FoxTheater_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 3.0'
	},
	DEN: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Denver%2C_Colorado_skyline_%28cropped_3x5%29.jpg/1920px-Denver%2C_Colorado_skyline_%28cropped_3x5%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Denver,_Colorado_skyline_(cropped_3x5).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Denver,_Colorado_skyline_(cropped_3x5).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	COS: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Colorado_Springs%2C_Colorado_%28cropped%29.jpg/1920px-Colorado_Springs%2C_Colorado_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Colorado_Springs,_Colorado_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Colorado_Springs,_Colorado_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	BDL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Hartford%2C_CT_skyline_%28cropped%29.jpg/1920px-Hartford%2C_CT_skyline_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Hartford,_CT_skyline_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hartford,_CT_skyline_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	HVN: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/New_Haven%2C_Connecticut_skyline_%28cropped%29.jpg/1920px-New_Haven%2C_Connecticut_skyline_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:New_Haven,_Connecticut_skyline_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:New_Haven,_Connecticut_skyline_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	ILG: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Wilmington%2C_Delaware%2C_USA.jpg/1920px-Wilmington%2C_Delaware%2C_USA.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Wilmington,_Delaware,_USA.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Wilmington,_Delaware,_USA.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	MIA: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Miami%2C_Florida%2C_Skyline_4.jpg/1920px-Miami%2C_Florida%2C_Skyline_4.jpg',
		credit: 'Wilfredo Rodríguez (Wilfredor)',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Miami,_Florida,_Skyline_4.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Miami,_Florida,_Skyline_4.jpg',
		source: 'Wikimedia Commons',
		license: 'CC0'
	},
	MCO: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Orlando%2C_Florida_%28cropped%29.jpg/1920px-Orlando%2C_Florida_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Orlando,_Florida_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Orlando,_Florida_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	TPA: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Downtown_Tampa%2C_Florida.jpg/1920px-Downtown_Tampa%2C_Florida.jpg',
		credit: 'Clément Bardot',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Downtown_Tampa,_Florida.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Downtown_Tampa,_Florida.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	JAX: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Jacksonville_skyline.jpg/1920px-Jacksonville_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Jacksonville_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jacksonville_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	RSW: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Cape_Coral%2C_Florida.jpg/1920px-Cape_Coral%2C_Florida.jpg',
		credit: 'David Wilson',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Cape_Coral,_Florida.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cape_Coral,_Florida.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	TLH: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Florida_Supreme_Court_2022.jpg/1920px-Florida_Supreme_Court_2022.jpg',
		credit: 'Urbantallahassee',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Florida_Supreme_Court_2022.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Florida_Supreme_Court_2022.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	ATL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/A2ATL20250614-0721_%28cropped%29.jpg/1920px-A2ATL20250614-0721_%28cropped%29.jpg',
		credit: 'AtlChampion',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:A2ATL20250614-0721_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:A2ATL20250614-0721_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	HNL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/2022_Views_from_Diamond_Head_02.jpg/1920px-2022_Views_from_Diamond_Head_02.jpg',
		credit: 'Farragutful',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:2022_Views_from_Diamond_Head_02.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:2022_Views_from_Diamond_Head_02.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	BOI: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Boise%2C_Idaho.jpg/1920px-Boise%2C_Idaho.jpg',
		credit: 'Jyoni Shuler',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Boise,_Idaho.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Boise,_Idaho.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	CHI: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Chicago_River_ferry_b.jpg/1920px-Chicago_River_ferry_b.jpg',
		credit: 'Wikimedia Commons contributor',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Chicago_River_ferry_b.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chicago_River_ferry_b.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	SPI: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Dana-Thomas_House%2C_Lawrence_Avenue_and_4th_Street%2C_Springfield%2C_IL_-_53322374502.jpg/1920px-Dana-Thomas_House%2C_Lawrence_Avenue_and_4th_Street%2C_Springfield%2C_IL_-_53322374502.jpg',
		credit: 'w_lemay',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Dana-Thomas_House,_Lawrence_Avenue_and_4th_Street,_Springfield,_IL_-_53322374502.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Dana-Thomas_House,_Lawrence_Avenue_and_4th_Street,_Springfield,_IL_-_53322374502.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 2.0'
	},
	RFD: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/East_State_Street_in_downtown_Rockford.jpg/1920px-East_State_Street_in_downtown_Rockford.jpg',
		credit: 'Alexbaumgarner',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:East_State_Street_in_downtown_Rockford.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:East_State_Street_in_downtown_Rockford.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	FWA: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Historic_Fort_Wayne%2C_Fort_Wayne%2C_Indiana%2C_May_2014.jpg/1920px-Historic_Fort_Wayne%2C_Fort_Wayne%2C_Indiana%2C_May_2014.jpg',
		credit: 'Momoneymoproblemz',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Historic_Fort_Wayne,_Fort_Wayne,_Indiana,_May_2014.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Historic_Fort_Wayne,_Fort_Wayne,_Indiana,_May_2014.jpg',
		source: 'Wikimedia Commons',
		license: 'CC0'
	},
	EVV: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Ford_Center_from_Main_Street.jpg/1920px-Ford_Center_from_Main_Street.jpg',
		credit: 'Nyttend',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Ford_Center_from_Main_Street.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ford_Center_from_Main_Street.jpg',
		source: 'Wikimedia Commons',
		license: 'Public domain'
	},
	DSM: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Morning_Skyline_-_Des_Moines%2C_Iowa_-_Winter_on_the_Des_Moines_River_%2824805016620%29_%28cropped%29.jpg/1920px-Morning_Skyline_-_Des_Moines%2C_Iowa_-_Winter_on_the_Des_Moines_River_%2824805016620%29_%28cropped%29.jpg',
		credit: 'Tony Webster from Minneapolis, Minnesota, United States',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Morning_Skyline_-_Des_Moines,_Iowa_-_Winter_on_the_Des_Moines_River_(24805016620)_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Morning_Skyline_-_Des_Moines,_Iowa_-_Winter_on_the_Des_Moines_River_(24805016620)_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	CID: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/d/d9/National-Czech-and-Slovak-Museum-Library_%28cropped%29.jpg_unscaled',
		credit: 'ArtisticAbode',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:National-Czech-and-Slovak-Museum-Library_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:National-Czech-and-Slovak-Museum-Library_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	ICT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Wichita%2C_Kansas_skyline.jpg/1920px-Wichita%2C_Kansas_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Wichita,_Kansas_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Wichita,_Kansas_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	SDF: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/5/55/Louisville_Skyline_2021_%283%29.jpg_unscaled',
		credit: 'Wikimedia Commons contributor',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Louisville_Skyline_2021_(3).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Louisville_Skyline_2021_(3).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	LEX: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/LexingtonDowntown.JPG_unscaled',
		credit: 'Madgeek1450 at English Wikipedia',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:LexingtonDowntown.JPG',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:LexingtonDowntown.JPG',
		source: 'Wikimedia Commons',
		license: 'Public domain'
	},
	MSY: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/New_Orleans_from_the_Air_September_2019_-_Central_Business_District_Skyline_%28cropped%29.jpg/1920px-New_Orleans_from_the_Air_September_2019_-_Central_Business_District_Skyline_%28cropped%29.jpg',
		credit: 'George Bannister',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:New_Orleans_from_the_Air_September_2019_-_Central_Business_District_Skyline_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:New_Orleans_from_the_Air_September_2019_-_Central_Business_District_Skyline_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	BTR: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Downtown_Baton_Rouge%2C_Louisiana_from_Tiger_Stadium_%28LSU%29.jpg/1920px-Downtown_Baton_Rouge%2C_Louisiana_from_Tiger_Stadium_%28LSU%29.jpg',
		credit: 'Spatms',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Baton_Rouge,_Louisiana_from_Tiger_Stadium_(LSU).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Baton_Rouge,_Louisiana_from_Tiger_Stadium_(LSU).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	SHV: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Shreveport_LA%2C_USA_-_panoramio_%286%29.jpg/1920px-Shreveport_LA%2C_USA_-_panoramio_%286%29.jpg',
		credit: 'Roman Eugeniusz',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Shreveport_LA,_USA_-_panoramio_(6).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shreveport_LA,_USA_-_panoramio_(6).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	PWM: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/TheOldPort.jpg/1920px-TheOldPort.jpg',
		credit: 'PhilipC',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:TheOldPort.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:TheOldPort.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	BWI: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Fell%27s_Point_Aerial_2022.jpg/1920px-Fell%27s_Point_Aerial_2022.jpg',
		credit: 'Matthew Binebrink',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Fell%27s_Point_Aerial_2022.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fell%27s_Point_Aerial_2022.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	BOS: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Boston_-Massachusetts_State_House_%2848718911666%29.jpg/1920px-Boston_-Massachusetts_State_House_%2848718911666%29.jpg',
		credit: 'Ajay Suresh from New York, NY, USA',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Boston_-Massachusetts_State_House_(48718911666).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Boston_-Massachusetts_State_House_(48718911666).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	ORH: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Worcester%2C_Massachusetts.jpg/1920px-Worcester%2C_Massachusetts.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Worcester,_Massachusetts.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Worcester,_Massachusetts.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	DTW: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Detroit_Skyline_from_Windsor_2025-09-01.jpg/1920px-Detroit_Skyline_from_Windsor_2025-09-01.jpg',
		credit: 'TheWxResearcher',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Detroit_Skyline_from_Windsor_2025-09-01.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Detroit_Skyline_from_Windsor_2025-09-01.jpg',
		source: 'Wikimedia Commons',
		license: 'CC0'
	},
	GRR: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Meyer_May_House.jpg/1920px-Meyer_May_House.jpg',
		credit: 'WMrapids',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Meyer_May_House.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Meyer_May_House.jpg',
		source: 'Wikimedia Commons',
		license: 'CC0'
	},
	LAN: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/State_Capital_and_Statue_-_panoramio.jpg/1920px-State_Capital_and_Statue_-_panoramio.jpg',
		credit: 'Andrew Martin',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:State_Capital_and_Statue_-_panoramio.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:State_Capital_and_Statue_-_panoramio.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 3.0'
	},
	MSP: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Minneapolis_Skyline_looking_south.jpg/1920px-Minneapolis_Skyline_looking_south.jpg',
		credit: 'BpA9543',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Minneapolis_Skyline_looking_south.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Minneapolis_Skyline_looking_south.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	JAN: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Mississippi_State_Capitol_Building_%2826815684617%29.jpg/1920px-Mississippi_State_Capitol_Building_%2826815684617%29.jpg',
		credit: 'formulanone from Huntsville, United States',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Mississippi_State_Capitol_Building_(26815684617).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Mississippi_State_Capitol_Building_(26815684617).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 2.0'
	},
	GPT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/FightingSeabee_NavalConstructionBattalionCenter_Gulfport%2CMS.jpg/1920px-FightingSeabee_NavalConstructionBattalionCenter_Gulfport%2CMS.jpg',
		credit: 'Woodlot',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:FightingSeabee_NavalConstructionBattalionCenter_Gulfport,MS.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:FightingSeabee_NavalConstructionBattalionCenter_Gulfport,MS.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	MCI: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Kansas_City_-_Downtown_-_panoramio_%2815%29.jpg_unscaled',
		credit: 'Stephen Edmonds',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Kansas_City_-_Downtown_-_panoramio_(15).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Kansas_City_-_Downtown_-_panoramio_(15).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	STL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/0/03/Gateway_Arch_-_St._Louis_-_Missouri_%2817275578342%29.jpg_unscaled',
		credit: 'Sam valadi',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Gateway_Arch_-_St._Louis_-_Missouri_(17275578342).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Gateway_Arch_-_St._Louis_-_Missouri_(17275578342).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	SGF: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Downtown_Springfield%2C_MO_and_Hammons_Field.jpg/1920px-Downtown_Springfield%2C_MO_and_Hammons_Field.jpg',
		credit: 'Raschmidt87',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Springfield,_MO_and_Hammons_Field.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Springfield,_MO_and_Hammons_Field.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	BIL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Billings%2C_Montana_skyline_in_2024.jpg/1920px-Billings%2C_Montana_skyline_in_2024.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Billings,_Montana_skyline_in_2024.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Billings,_Montana_skyline_in_2024.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	OMA: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Omaha%2C_Nebraska.jpg/1920px-Omaha%2C_Nebraska.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Omaha,_Nebraska.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Omaha,_Nebraska.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	LNK: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Lincoln%2C_Nebraska_skyline.jpg/1920px-Lincoln%2C_Nebraska_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Lincoln,_Nebraska_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lincoln,_Nebraska_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	MHT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Manchester%2C_New_Hampshire_skyline.jpg/1920px-Manchester%2C_New_Hampshire_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Manchester,_New_Hampshire_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Manchester,_New_Hampshire_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	EWR: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/2025-09-12_12_24_59_Aerial_view_of_downtown_in_Newark%2C_Essex_County%2C_New_Jersey_from_an_aircraft_which_just_departed_from_Newark_Liberty_International_Airport.jpg/1920px-thumbnail.jpg',
		credit: 'Famartin',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:2025-09-12_12_24_59_Aerial_view_of_downtown_in_Newark,_Essex_County,_New_Jersey_from_an_aircraft_which_just_departed_from_Newark_Liberty_International_Airport.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:2025-09-12_12_24_59_Aerial_view_of_downtown_in_Newark,_Essex_County,_New_Jersey_from_an_aircraft_which_just_departed_from_Newark_Liberty_International_Airport.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	ABQ: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Albuquerque%2C_New_Mexico_skyline.jpg/1920px-Albuquerque%2C_New_Mexico_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Albuquerque,_New_Mexico_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Albuquerque,_New_Mexico_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	NYC: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_%28cropped%29.jpg/1920px-View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_%28cropped%29.jpg',
		credit: 'Dllu',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	BUF: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Buffalo%2C_NY_skyline.jpg/1920px-Buffalo%2C_NY_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Buffalo,_NY_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Buffalo,_NY_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	ALB: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Albany%2C_New_York.jpg/1920px-Albany%2C_New_York.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Albany,_New_York.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Albany,_New_York.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	SYR: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Syracuse%2C_New_York_skyline_%28cropped%29.jpg/1920px-Syracuse%2C_New_York_skyline_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Syracuse,_New_York_skyline_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Syracuse,_New_York_skyline_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	CLT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Uptown_Charlotte_2018_taking_by_DJI_Phantom_4_pro.jpg/1920px-Uptown_Charlotte_2018_taking_by_DJI_Phantom_4_pro.jpg',
		credit: 'Precisionviews',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Uptown_Charlotte_2018_taking_by_DJI_Phantom_4_pro.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Uptown_Charlotte_2018_taking_by_DJI_Phantom_4_pro.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	RDU: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Raleigh_Skyline.jpg/1920px-Raleigh_Skyline.jpg',
		credit: 'Abhiram Juvvadi',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Raleigh_Skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Raleigh_Skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	GSO: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Greensboro_Skyline.jpg_unscaled',
		credit: 'Beyonce245 of English Wikipedia.',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Greensboro_Skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Greensboro_Skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'Public domain'
	},
	ILM: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/6/60/BRIDGE_2024-05-07_Cape_Fear_Memorial_Bridge_Press_Conf-831-155_%28cropped%29.jpg_unscaled',
		credit: 'NCDOTcommunications',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:BRIDGE_2024-05-07_Cape_Fear_Memorial_Bridge_Press_Conf-831-155_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:BRIDGE_2024-05-07_Cape_Fear_Memorial_Bridge_Press_Conf-831-155_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	FAR: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Downtown_Fargo_Aerial_-_Facing_Southeast_%2851009704407%29.jpg/1920px-Downtown_Fargo_Aerial_-_Facing_Southeast_%2851009704407%29.jpg',
		credit: 'formulanone',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Fargo_Aerial_-_Facing_Southeast_(51009704407).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Fargo_Aerial_-_Facing_Southeast_(51009704407).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 2.0'
	},
	CMH: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Downtown_Columbus_View_from_Main_St_Bridge_-_edit1.jpg/1920px-Downtown_Columbus_View_from_Main_St_Bridge_-_edit1.jpg',
		credit: 'Paul Wasneski',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Columbus_View_from_Main_St_Bridge_-_edit1.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Columbus_View_from_Main_St_Bridge_-_edit1.jpg',
		source: 'Wikimedia Commons',
		license: 'Public domain'
	},
	CLE: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Cleveland_skyline_from_Lakewood_Park%2C_January_2026.jpg/1920px-Cleveland_skyline_from_Lakewood_Park%2C_January_2026.jpg',
		credit: 'Erik Drost',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Cleveland_skyline_from_Lakewood_Park,_January_2026.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Cleveland_skyline_from_Lakewood_Park,_January_2026.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	CVG: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Downtown_Cincinnati_viewed_from_Devou_Park_%28cropped%29.jpg/1920px-Downtown_Cincinnati_viewed_from_Devou_Park_%28cropped%29.jpg',
		credit: 'EEJCC',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Cincinnati_viewed_from_Devou_Park_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Downtown_Cincinnati_viewed_from_Devou_Park_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	TOL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Toledo_Museum_of_Art_exterior%2C_Art_Museum_Dr_entrance.jpg/1920px-Toledo_Museum_of_Art_exterior%2C_Art_Museum_Dr_entrance.jpg',
		credit: 'Jason Zhang',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Toledo_Museum_of_Art_exterior,_Art_Museum_Dr_entrance.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Toledo_Museum_of_Art_exterior,_Art_Museum_Dr_entrance.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	DAY: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Dayton_Skyline_-_Sunset_September_2022_%28cropped%29.jpg/1920px-Dayton_Skyline_-_Sunset_September_2022_%28cropped%29.jpg',
		credit: 'Blervis',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Dayton_Skyline_-_Sunset_September_2022_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Dayton_Skyline_-_Sunset_September_2022_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	OKC: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Oklahoma_City_skyline_from_drone.jpg/1920px-Oklahoma_City_skyline_from_drone.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Oklahoma_City_skyline_from_drone.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Oklahoma_City_skyline_from_drone.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	TUL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Tulsa_skyline_aerial%2C_April_2023.jpg/1920px-Tulsa_skyline_aerial%2C_April_2023.jpg',
		credit: 'Nils Huenerfuerst',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Tulsa_skyline_aerial,_April_2023.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tulsa_skyline_aerial,_April_2023.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	PDX: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Portland_Oregon_Aerial%2C_June_2025.jpg_unscaled',
		credit: 'Spicypepper999',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Portland_Oregon_Aerial,_June_2025.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Portland_Oregon_Aerial,_June_2025.jpg',
		source: 'Wikimedia Commons',
		license: 'CC0'
	},
	EUG: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/102707-Oregon-Autzen-USC-UO-Sanchezpass.jpg/1920px-102707-Oregon-Autzen-USC-UO-Sanchezpass.jpg',
		credit: "Bobak Ha'Eri",
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:102707-Oregon-Autzen-USC-UO-Sanchezpass.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:102707-Oregon-Autzen-USC-UO-Sanchezpass.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 3.0'
	},
	PHL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Philadelphia_skyline_20240528_%28cropped_2-1%29.jpg/1920px-Philadelphia_skyline_20240528_%28cropped_2-1%29.jpg',
		credit: '颐园居',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Philadelphia_skyline_20240528_(cropped_2-1).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Philadelphia_skyline_20240528_(cropped_2-1).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	PIT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Ascending_the_Duquesne_Incline.jpg/1920px-Ascending_the_Duquesne_Incline.jpg',
		credit: 'Dllu',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Ascending_the_Duquesne_Incline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ascending_the_Duquesne_Incline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	ABE: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Allentown%2C_Pennsylvania_%28cropped%29.jpg/1920px-Allentown%2C_Pennsylvania_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Allentown,_Pennsylvania_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Allentown,_Pennsylvania_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	MDT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Pennsylvania_State_Capitol_east_side_April_2022.jpeg/1920px-Pennsylvania_State_Capitol_east_side_April_2022.jpeg',
		credit: 'Dough4872',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Pennsylvania_State_Capitol_east_side_April_2022.jpeg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Pennsylvania_State_Capitol_east_side_April_2022.jpeg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	PVD: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Providence_RI_skyline.jpg/1920px-Providence_RI_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Providence_RI_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Providence_RI_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	CHS: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/East_Battery_Street_Charleston_Aug2010.jpg_unscaled',
		credit: 'Chris Pruitt',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:East_Battery_Street_Charleston_Aug2010.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:East_Battery_Street_Charleston_Aug2010.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	CAE: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Fall_skyline_of_Columbia_SC_from_Arsenal_Hill.jpg_unscaled',
		credit: 'Akhenaton06',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Fall_skyline_of_Columbia_SC_from_Arsenal_Hill.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Fall_skyline_of_Columbia_SC_from_Arsenal_Hill.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	GSP: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/2024-4-12-Falls_Park_Waterfall_Greenville_South_Carolina_by_Yousef_AbdulHusain.jpg/1920px-2024-4-12-Falls_Park_Waterfall_Greenville_South_Carolina_by_Yousef_AbdulHusain.jpg',
		credit: 'CantoV',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:2024-4-12-Falls_Park_Waterfall_Greenville_South_Carolina_by_Yousef_AbdulHusain.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:2024-4-12-Falls_Park_Waterfall_Greenville_South_Carolina_by_Yousef_AbdulHusain.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	FSD: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Downtown_and_Falls_Park_03-16-24.jpg/1920px-Downtown_and_Falls_Park_03-16-24.jpg',
		credit: 'Maxpower2727',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Downtown_and_Falls_Park_03-16-24.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Downtown_and_Falls_Park_03-16-24.jpg',
		source: 'Wikimedia Commons',
		license: 'CC0'
	},
	BNA: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Nashville_from_Cumberland_River_September_2026_005.jpg/1920px-Nashville_from_Cumberland_River_September_2026_005.jpg',
		credit: 'King of Hearts',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Nashville_from_Cumberland_River_September_2026_005.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Nashville_from_Cumberland_River_September_2026_005.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	MEM: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Skyline_of_Memphis%2C_TN.jpg/1920px-Skyline_of_Memphis%2C_TN.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Skyline_of_Memphis,_TN.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Skyline_of_Memphis,_TN.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	TYS: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Four-market-square-tn1.jpg/1920px-Four-market-square-tn1.jpg',
		credit: 'Brian Stansberry',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Four-market-square-tn1.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Four-market-square-tn1.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 3.0'
	},
	CHA: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Chattanooga%2C_Tennessee_%282023%29.jpg/1920px-Chattanooga%2C_Tennessee_%282023%29.jpg',
		credit: 'WeaponizingArchitecture',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Chattanooga,_Tennessee_(2023).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chattanooga,_Tennessee_(2023).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	HOU: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Texas_medical_center.jpg/1920px-Texas_medical_center.jpg',
		credit: 'Katie Haugland Brown',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Texas_medical_center.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Texas_medical_center.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 2.0'
	},
	SAT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/San_Antonio_Botanical_Garden_Overlook_View.jpg/1920px-San_Antonio_Botanical_Garden_Overlook_View.jpg',
		credit: 'Jouaienttoi',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:San_Antonio_Botanical_Garden_Overlook_View.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:San_Antonio_Botanical_Garden_Overlook_View.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	ELP: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/El_Paso_Cityscape_%28cropped%29.jpg/1920px-El_Paso_Cityscape_%28cropped%29.jpg',
		credit: 'WmCheez',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:El_Paso_Cityscape_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:El_Paso_Cityscape_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	MFE: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Skyline_of_McAllen.jpg/1920px-Skyline_of_McAllen.jpg',
		credit: 'Theunderratedtaco',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Skyline_of_McAllen.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Skyline_of_McAllen.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	CRP: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Corpus_Christi_skyline.jpg/1920px-Corpus_Christi_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Corpus_Christi_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Corpus_Christi_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	LBB: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Lubbock_Skyline.jpg/1920px-Lubbock_Skyline.jpg',
		credit: 'Noah Puente',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Lubbock_Skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lubbock_Skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC0'
	},
	SLC: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/SLC_Skyline_2024.jpg/1920px-SLC_Skyline_2024.jpg',
		credit: 'Invictus323',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:SLC_Skyline_2024.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:SLC_Skyline_2024.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	BTV: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/View_of_the_Burlington_Marketplace_2017-10-01.jpg/1920px-View_of_the_Burlington_Marketplace_2017-10-01.jpg',
		credit: 'Carol M. Highsmith',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:View_of_the_Burlington_Marketplace_2017-10-01.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:View_of_the_Burlington_Marketplace_2017-10-01.jpg',
		source: 'Wikimedia Commons',
		license: 'Public domain'
	},
	ORF: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/VB_Oceanfront.jpg/1920px-VB_Oceanfront.jpg',
		credit: 'DanRVA',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:VB_Oceanfront.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:VB_Oceanfront.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	RIC: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/A_downtown_view_of_Richmond%2C_VA.jpg/1920px-A_downtown_view_of_Richmond%2C_VA.jpg',
		credit: 'Bruce Emmerling',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:A_downtown_view_of_Richmond,_VA.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_downtown_view_of_Richmond,_VA.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	SEA: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Seattle_Center_as_night_falls.jpg/1920px-Seattle_Center_as_night_falls.jpg',
		credit: 'Jeffery Hayes',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Seattle_Center_as_night_falls.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Seattle_Center_as_night_falls.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 3.0'
	},
	CRW: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/The_West_Virginia_State_Capitol_building_-_Image03.jpg/1920px-The_West_Virginia_State_Capitol_building_-_Image03.jpg',
		credit: 'Daniel G Rego',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:The_West_Virginia_State_Capitol_building_-_Image03.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:The_West_Virginia_State_Capitol_building_-_Image03.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	MKE: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/6/61/Milwaukee_June_2026_%28cropped%29.jpg_unscaled',
		credit: 'Wikimedia Commons contributor',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Milwaukee_June_2026_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Milwaukee_June_2026_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	CYS: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/5/53/CheyenneWyoming_%28cropped%29.jpg_unscaled',
		credit: 'Vasiliymeshko',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:CheyenneWyoming_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:CheyenneWyoming_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	YYZ: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Toronto_Skyline_from_Snake_Island%2C_September_11_2026_%2801%29.jpg/1920px-Toronto_Skyline_from_Snake_Island%2C_September_11_2026_%2801%29.jpg',
		credit: 'Dillan Payne',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Toronto_Skyline_from_Snake_Island,_September_11_2026_(01).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Toronto_Skyline_from_Snake_Island,_September_11_2026_(01).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	YKF: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Kitchener%2C_Ontario.jpg/1920px-Kitchener%2C_Ontario.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Kitchener,_Ontario.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kitchener,_Ontario.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YXU: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/London_Ontario_Skyline_2017_%28cropped%29.jpg/1920px-London_Ontario_Skyline_2017_%28cropped%29.jpg',
		credit: 'Mcalpinestudios',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:London_Ontario_Skyline_2017_(cropped).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:London_Ontario_Skyline_2017_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	YQG: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Windsor%2C_Ontario_%28aerial_view%29.jpg/1920px-Windsor%2C_Ontario_%28aerial_view%29.jpg',
		credit: 'WMrapids',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Windsor,_Ontario_(aerial_view).jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Windsor,_Ontario_(aerial_view).jpg',
		source: 'Wikimedia Commons',
		license: 'CC0'
	},
	YSB: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Sudbury_downtown.JPG_unscaled',
		credit: 'P199',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Sudbury_downtown.JPG',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sudbury_downtown.JPG',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	YUL: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Montreal%2C_Quebec_skyline.jpg/1920px-Montreal%2C_Quebec_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Montreal,_Quebec_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Montreal,_Quebec_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YQB: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Quebec_City_in_September_2026.jpg/1920px-Quebec_City_in_September_2026.jpg',
		credit: 'Hayden Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Quebec_City_in_September_2026.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Quebec_City_in_September_2026.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YVR: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Skyline_of_Vancouver%2C_Canada.jpg/1920px-Skyline_of_Vancouver%2C_Canada.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Skyline_of_Vancouver,_Canada.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Skyline_of_Vancouver,_Canada.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YYJ: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Victoria_BC%2C_Canada_%28Johnson_Street%29_-_panoramio.jpg/1920px-Victoria_BC%2C_Canada_%28Johnson_Street%29_-_panoramio.jpg',
		credit: 'MARELBU',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Victoria_BC,_Canada_(Johnson_Street)_-_panoramio.jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Victoria_BC,_Canada_(Johnson_Street)_-_panoramio.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 3.0'
	},
	YLW: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Kelowna_city_view_from_Knox_Mountain.jpg/1920px-Kelowna_city_view_from_Knox_Mountain.jpg',
		credit: 'Gladgan',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Kelowna_city_view_from_Knox_Mountain.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kelowna_city_view_from_Knox_Mountain.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	YYC: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/b/bb/Downtown_Calgary_2020-4.jpg_unscaled',
		credit: 'AceYYC',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Downtown_Calgary_2020-4.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Downtown_Calgary_2020-4.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 4.0'
	},
	YEG: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/7/74/Alberta_Legislature_Building_at_night.jpg_unscaled',
		credit: 'Hugh Lee',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Alberta_Legislature_Building_at_night.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Alberta_Legislature_Building_at_night.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 2.0'
	},
	YWG: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Winnipeg%2C_Manitoba.jpg/1920px-Winnipeg%2C_Manitoba.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Winnipeg,_Manitoba.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Winnipeg,_Manitoba.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YXE: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Saskatoon%2C_Saskatchewan.jpg/1920px-Saskatoon%2C_Saskatchewan.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Saskatoon,_Saskatchewan.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Saskatoon,_Saskatchewan.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YQR: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Regina%2C_Saskatchewan.jpg/1920px-Regina%2C_Saskatchewan.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Regina,_Saskatchewan.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Regina,_Saskatchewan.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YHZ: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Halifax_Harbour_Sunset_Skyline%2C_Nova_Scotia_%2824237034620%29.jpg/1920px-Halifax_Harbour_Sunset_Skyline%2C_Nova_Scotia_%2824237034620%29.jpg',
		credit: 'Tony Webster from Minneapolis, Minnesota',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Halifax_Harbour_Sunset_Skyline,_Nova_Scotia_(24237034620).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Halifax_Harbour_Sunset_Skyline,_Nova_Scotia_(24237034620).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 2.0'
	},
	YQM: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/View_of_the_Moncton%2C_New_Brunswick_skyline_%28cropped%29.jpg/1920px-View_of_the_Moncton%2C_New_Brunswick_skyline_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:View_of_the_Moncton,_New_Brunswick_skyline_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:View_of_the_Moncton,_New_Brunswick_skyline_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YFC: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Fredericton%2C_New_Brunswick_aerial_view_%28cropped%29.jpg/1920px-Fredericton%2C_New_Brunswick_aerial_view_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:Fredericton,_New_Brunswick_aerial_view_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Fredericton,_New_Brunswick_aerial_view_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YYG: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Charlottetown%2C_PEI_skyline.jpg/1920px-Charlottetown%2C_PEI_skyline.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Charlottetown,_PEI_skyline.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Charlottetown,_PEI_skyline.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YYT: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/St._John%27s%2C_Newfoundland_and_Labrador_aerial_view_of_downtown_%28cropped%29.jpg/1920px-St._John%27s%2C_Newfoundland_and_Labrador_aerial_view_of_downtown_%28cropped%29.jpg',
		credit: 'Quintin Soloviev',
		creditUrl:
			'https://commons.wikimedia.org/wiki/File:St._John%27s,_Newfoundland_and_Labrador_aerial_view_of_downtown_(cropped).jpg',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:St._John%27s,_Newfoundland_and_Labrador_aerial_view_of_downtown_(cropped).jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	},
	YXY: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Yukon_River_at_Whitehorse_-b.jpg/1920px-Yukon_River_at_Whitehorse_-b.jpg',
		credit: 'Gareth Sloan from Montreal, Canada',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Yukon_River_at_Whitehorse_-b.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Yukon_River_at_Whitehorse_-b.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY-SA 2.0'
	},
	YFB: {
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Iqaluit%2C_Nunavut.jpg/1920px-Iqaluit%2C_Nunavut.jpg',
		credit: 'Quintin Soloviev',
		creditUrl: 'https://commons.wikimedia.org/wiki/File:Iqaluit,_Nunavut.jpg',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Iqaluit,_Nunavut.jpg',
		source: 'Wikimedia Commons',
		license: 'CC BY 4.0'
	}
};
