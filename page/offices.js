// Made by source/build_offices.py from the Book of Common Prayer (1979), which is in the public domain. Morning Prayer: pages 37 and 75. Evening Prayer: pages 61 and 115.
const OFFICES = {
 "1": {
  "mp": {
   "sentences": {
    "advent": [
     [
      "Watch ye, for ye know not when the master of the house cometh, at even, or at midnight, or at the cock-crowing, or in the morning; lest coming suddenly he find you sleeping.",
      "Mark 13:35, 36"
     ],
     [
      "Prepare ye the way of the Lord, make straight in the desert a highway for our God.",
      "Isaiah 40:3"
     ],
     [
      "The glory of the Lord shall be revealed, and all flesh shall see it together.",
      "Isaiah 40:5"
     ]
    ],
    "christmas": [
     [
      "Behold, I bring you good tidings of great joy, which shall be to all people. For unto you is born this day in the city of David a Savior, which is Christ the Lord.",
      "Luke 2:10, 11"
     ],
     [
      "Behold, the tabernacle of God is with men, and he will dwell with them, and they shall be his people, and God himself shall be with them, and be their God.",
      "Revelation 21:3"
     ]
    ],
    "epiphany": [
     [
      "The Gentiles shall come to thy light, and kings to the brightness of thy rising.",
      "Isaiah 60:3"
     ],
     [
      "I will give thee for a light to the Gentiles, that thou mayest be my salvation unto the end of the earth.",
      "Isaiah 49:6b"
     ],
     [
      "From the rising of the sun even unto the going down of the same my Name shall be great among the Gentiles, and in every place incense shall be offered unto my Name, and a pure offering: for my Name shall be great among the heathen, saith the Lord of hosts.",
      "Malachi 1:11"
     ]
    ],
    "lent": [
     [
      "If we say that we have no sin, we deceive ourselves, and the truth is not in us; but if we confess our sins, God is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.",
      "1 John 1:8, 9"
     ],
     [
      "Rend your heart, and not your garments, and turn unto the Lord your God; for he is gracious and merciful, slow to anger and of great kindness, and repenteth him of the evil.",
      "Joel 2:13"
     ],
     [
      "I will arise and go to my father, and will say unto him, “Father, I have sinned against heaven, and before thee, and am no more worthy to be called thy son.”",
      "Luke 15:18, 19"
     ],
     [
      "To the Lord our God belong mercies and forgivenesses, though we have rebelled against him; neither have we obeyed the voice of the Lord our God, to walk in his laws which he set before us.",
      "Daniel 9:9, 10"
     ],
     [
      "Jesus said, “Whosoever will come after me, let him deny himself, and take up his cross, and follow me.”",
      "Mark 8:34"
     ]
    ],
    "holyweek": [
     [
      "All we like sheep have gone astray; we have turned every one to his own way; and the Lord hath laid on him the iniquity of us all.",
      "Isaiah 53:6"
     ],
     [
      "Is it nothing to you, all ye that pass by? Behold and see if there be any sorrow like unto my sorrow which is done unto me, wherewith the Lord hath afflicted me.",
      "Lamentations 1:12"
     ]
    ],
    "easter": [
     [
      "This is the day which the Lord hath made; we will rejoice and be glad in it.",
      "Psalm 118:24"
     ],
     [
      "Thanks be to God, which giveth us the victory through our Lord Jesus Christ.",
      "1 Corinthians 15:57"
     ],
     [
      "If ye then be risen with Christ, seek those things which are above, where Christ sitteth on the right hand of God.",
      "Colossians 3:1"
     ],
     [
      "Christ is not entered into the holy places made with hands, which are the figures of the true; but into heaven itself, now to appear in the presence of God for us.",
      "Hebrews 9:24"
     ],
     [
      "Ye shall receive power, after that the Holy Ghost is come upon you; and ye shall be witnesses unto me both in Jerusalem, and in all Judaea, and in Samaria, and unto the uttermost part of the earth.",
      "Acts 1:8"
     ]
    ],
    "trinity": [
     [
      "Holy, holy, holy, Lord God Almighty, which was, and is, and is to come.",
      "Revelation 4:8"
     ]
    ],
    "saints": [
     [
      "We give thanks unto the Father, which hath made us meet to be partakers of the inheritance of the saints in light.",
      "Colossians 1:12"
     ],
     [
      "Ye are no more strangers and foreigners, but fellow-citizens with the saints and of the household of God.",
      "Ephesians 2:19"
     ],
     [
      "Their sound is gone out into all lands; and their words into the ends of the world.",
      "Psalm 19:4"
     ]
    ],
    "thanks": [
     [
      "O give thanks unto the Lord, and call upon his Name; tell the people what things he hath done.",
      "Psalm 105:1"
     ]
    ],
    "any": [
     [
      "Grace be unto you, and peace, from God our Father, and from the Lord Jesus Christ.",
      "Philippians 1:2"
     ],
     [
      "I was glad when they said unto me, “We will go into the house of the Lord.”",
      "Psalm 122:1"
     ],
     [
      "Let the words of my mouth, and the meditation of my heart, be alway acceptable in thy sight, O Lord, my strength and my redeemer.",
      "Psalm 19:14"
     ],
     [
      "O send out thy light and thy truth, that they may lead me, and bring me unto thy holy hill, and to thy dwelling.",
      "Psalm 43:3"
     ],
     [
      "The Lord is in his holy temple; let all the earth keep silence before him.",
      "Habakkuk 2:20"
     ],
     [
      "The hour cometh, and now is, when the true worshipers shall worship the Father in spirit and in truth; for the Father seeketh such to worship him.",
      "John 4:23"
     ],
     [
      "Thus saith the high and lofty One that inhabiteth eternity, whose name is Holy, “I dwell in the high and holy place, with him also that is of a contrite and humble spirit, to revive the spirit of the humble, and to revive the heart of the contrite ones.”",
      "Isaiah 57:15"
     ]
    ]
   },
   "easterCall": [
    "Alleluia! Christ is risen.",
    "The Lord is risen indeed. Alleluia!"
   ],
   "bid": [
    "Dearly beloved, we have come together in the presence of Almighty God our heavenly Father, to render thanks for the great benefits that we have received at his hands, to set forth his most worthy praise, to hear his holy Word, and to ask, for ourselves and on behalf of others, those things that are necessary for our life and our salvation. And so that we may prepare ourselves in heart and mind to worship him, let us kneel in silence, and with penitent and obedient hearts confess our sins, that we may obtain forgiveness by his infinite goodness and mercy.",
    "Let us humbly confess our sins unto Almighty God."
   ],
   "confess": "Almighty and most merciful Father,\nwe have erred and strayed from thy ways like lost sheep,\nwe have followed too much the devices and desires of our own hearts,\nwe have offended against thy holy laws,\nwe have left undone those things which we ought to have done,\nand we have done those things which we ought not to have done.\nBut thou, O Lord, have mercy upon us,\nspare thou those who confess their faults,\nrestore thou those who are penitent,\naccording to thy promises declared unto mankind\nin Christ Jesus our Lord;\nand grant, O most merciful Father, for his sake,\nthat we may hereafter live a godly, righteous, and sober life,\nto the glory of thy holy Name. Amen.",
   "open": [
    "O Lord, open thou our lips.",
    "And our mouth shall show forth thy praise."
   ],
   "glory": "Glory to the Father, and to the Son, and to the Holy Spirit: as it was in the beginning, is now, and will be for ever. Amen.",
   "antiphons": {
    "advent": [
     "Our King and Savior draweth nigh: O come, let us adore him."
    ],
    "christmas": [
     "Alleluia. Unto us a child is born: O come, let us adore him. Alleluia."
    ],
    "epiphany": [
     "The Lord hath manifested forth his glory: O come, let us adore him."
    ],
    "lent": [
     "The Lord is full of compassion and mercy: O come, let us adore him."
    ],
    "easter": [
     "Alleluia. The Lord is risen indeed: O come, let us adore him. Alleluia."
    ],
    "ascension": [
     "Alleluia. Christ the Lord ascendeth into heaven: O come, let us adore him. Alleluia."
    ],
    "pentecost": [
     "Alleluia. The Spirit of the Lord filleth the world: O come, let us adore him. Alleluia."
    ],
    "trinity": [
     "Father, Son, and Holy Ghost, one God: O come, let us adore him."
    ],
    "any": [
     "The earth is the Lord’s for he made it: O come, let us adore him.",
     "Worship the Lord in the beauty of holiness: O come, let us adore him.",
     "The mercy of the Lord is everlasting: O come, let us adore him."
    ],
    "feast": [
     "[Alleluia.] The Word was made flesh and dwelt among us: O come, let us adore him. [Alleluia.]"
    ],
    "saints": [
     "[Alleluia.] The Lord is glorious in his saints: O come, let us adore him. [Alleluia.]"
    ]
   },
   "venite": [
    "O come, let us sing unto the Lord; *\nlet us heartily rejoice in the strength of our salvation.",
    "Let us come before his presence with thanksgiving, *\nand show ourselves glad in him with psalms.",
    "For the Lord is a great God, *\nand a great King above all gods.",
    "In his hand are all the corners of the earth, *\nand the strength of the hills is his also.",
    "The sea is his and he made it, *\nand his hands prepared the dry land.",
    "O come, let us worship and fall down *\nand kneel before the Lord our Maker.",
    "For he is the Lord our God, *\nand we are the people of his pasture\nand the sheep of his hand.",
    "O worship the Lord in the beauty of holiness; *\nlet the whole earth stand in awe of him.",
    "For he cometh, for he cometh to judge the earth, *\nand with righteousness to judge the world\nand the peoples with his truth."
   ],
   "jubilate": [
    "O be joyful in the Lord all ye lands; *\nserve the Lord with gladness\nand come before his presence with a song.",
    "Be ye sure that the Lord he is God;\nit is he that hath made us and not we ourselves; *\nwe are his people and the sheep of his pasture.",
    "O go your way into his gates with thanksgiving\nand into his courts with praise; *\nbe thankful unto him and speak good of his Name.",
    "For the Lord is gracious;\nhis mercy is everlasting; *\nand his truth endureth from generation to generation."
   ],
   "pascha": [
    "Alleluia.\nChrist our Passover is sacrificed for us, *\ntherefore let us keep the feast,",
    "Not with old leaven,\nneither with the leaven of malice and wickedness, *\nbut with the unleavened bread of sincerity and truth. Alleluia.",
    "Christ being raised from the dead dieth no more; *\ndeath hath no more dominion over him.",
    "For in that he died, he died unto sin once; *\nbut in that he liveth, he liveth unto God.",
    "Likewise reckon ye also yourselves to be dead indeed unto sin, *\nbut alive unto God through Jesus Christ our Lord. Alleluia.",
    "Christ is risen from the dead, *\nand become the first fruits of them that slept.",
    "For since by man came death, *\nby man came also the resurrection of the dead.",
    "For as in Adam all die, *\neven so in Christ shall all be made alive. Alleluia."
   ],
   "creed": "I believe in God, the Father almighty,\nmaker of heaven and earth;\nAnd in Jesus Christ his only Son our Lord;\nwho was conceived by the Holy Ghost,\nborn of the Virgin Mary,\nsuffered under Pontius Pilate,\nwas crucified, dead, and buried.\nHe descended into hell.\nThe third day he rose again from the dead.\nHe ascended into heaven,\nand sitteth on the right hand of God the Father almighty.\nFrom thence he shall come to judge the quick and the dead.\nI believe in the Holy Ghost,\nthe holy catholic Church,\nthe communion of saints,\nthe forgiveness of sins,\nthe resurrection of the body,\nand the life everlasting. Amen.",
   "suffrages": {
    "A": [
     [
      "V",
      "O Lord, show thy mercy upon us;"
     ],
     [
      "R",
      "And grant us thy salvation."
     ],
     [
      "V",
      "Endue thy ministers with righteousness;"
     ],
     [
      "R",
      "And make thy chosen people joyful."
     ],
     [
      "V",
      "Give peace, O Lord, in all the world;"
     ],
     [
      "R",
      "For only in thee can we live in safety."
     ],
     [
      "V",
      "Lord, keep this nation under thy care;"
     ],
     [
      "R",
      "And guide us in the way of justice and truth."
     ],
     [
      "V",
      "Let thy way be known upon earth;"
     ],
     [
      "R",
      "Thy saving health among all nations."
     ],
     [
      "V",
      "Let not the needy, O Lord, be forgotten;"
     ],
     [
      "R",
      "Nor the hope of the poor be taken away."
     ],
     [
      "V",
      "Create in us clean hearts, O God;"
     ],
     [
      "R",
      "And sustain us with thy Holy Spirit."
     ]
    ],
    "B": [
     [
      "V",
      "O Lord, save thy people, and bless thine heritage;"
     ],
     [
      "R",
      "Govern them and lift them up for ever."
     ],
     [
      "V",
      "Day by day we magnify thee;"
     ],
     [
      "R",
      "And we worship thy Name ever, world without end."
     ],
     [
      "V",
      "Vouchsafe, O Lord, to keep us this day without sin;"
     ],
     [
      "R",
      "O Lord, have mercy upon us, have mercy upon us."
     ],
     [
      "V",
      "O Lord, let thy mercy be upon us;"
     ],
     [
      "R",
      "As our trust is in thee."
     ],
     [
      "V",
      "O Lord, in thee have I trusted;"
     ],
     [
      "R",
      "Let me never be confounded."
     ]
    ]
   },
   "collects": {
    "Sundays": "O God, who makest us glad with the weekly remembrance of the glorious resurrection of thy Son our Lord: Grant us this day such blessing through our worship of thee, that the days to come may be spent in thy favor; through the same Jesus Christ our Lord. Amen.",
    "Fridays": "Almighty God, whose most dear Son went not up to joy but first he suffered pain, and entered not into glory before he was crucified: Mercifully grant that we, walking in the way of the cross, may find it none other than the way of life and peace; through the same thy Son Jesus Christ our Lord. Amen.",
    "Saturdays": "Almighty God, who after the creation of the world didst rest from all thy works and sanctify a day of rest for all thy creatures: Grant that we, putting away all earthly anxieties, may be duly prepared for the service of thy sanctuary, and that our rest here upon earth may be a preparation for the eternal rest promised to thy people in heaven; through Jesus Christ our Lord. Amen.",
    "the Renewal of Life": "O God, the King eternal, who dividest the day from the night and turnest the shadow of death into the morning: Drive far from us all wrong desires, incline our hearts to keep thy law, and guide our feet into the way of peace; that, having done thy will with cheerfulness while it was day, we may, when the night cometh, rejoice to give thee thanks; through Jesus Christ our Lord. Amen.",
    "Peace": "O God, who art the author of peace and lover of concord, in knowledge of whom standeth our eternal life, whose service is perfect freedom: Defend us, thy humble servants, in all assaults of our enemies; that we, surely trusting in thy defense, may not fear the power of any adversaries; through the might of Jesus Christ our Lord. Amen.",
    "Grace": "O Lord, our heavenly Father, almighty and everlasting God, who hast safely brought us to the beginning of this day: Defend us in the same with thy mighty power; and grant that this day we fall into no sin, neither run into any kind of danger; but that we, being ordered by thy governance, may do always what is righteous in thy sight; through Jesus Christ our Lord. Amen.",
    "Guidance": "O heavenly Father, in whom we live and move and have our being: We humbly pray thee so to guide and govern us by thy Holy Spirit, that in all the cares and occupations of our life we may not forget thee, but may remember that we are ever walking in thy sight; through Jesus Christ our Lord. Amen."
   },
   "mission": [
    "Almighty and everlasting God, by whose Spirit the whole body of thy faithful people is governed and sanctified: Receive our supplications and prayers which we offer before thee for all members of thy holy Church, that in their vocation and ministry they may truly and godly serve thee; through our Lord and Savior Jesus Christ. Amen.",
    "O God, who hast made of one blood all the peoples of the earth, and didst send thy blessed Son to preach peace to those who are far off and to those who are near: Grant that people everywhere may seek after thee and find thee; bring the nations into thy fold; pour out thy Spirit upon all flesh; and hasten the coming of thy kingdom; through the same thy Son Jesus Christ our Lord. Amen.",
    "Lord Jesus Christ, who didst stretch out thine arms of love on the hard wood of the cross that everyone might come within the reach of thy saving embrace: So clothe us in thy Spirit that we, reaching forth our hands in love, may bring those who do not know thee to the knowledge and love of thee; for the honor of thy Name. Amen."
   ],
   "thanks": "Almighty God, Father of all mercies,\nwe thine unworthy servants\ndo give thee most humble and hearty thanks\nfor all thy goodness and loving-kindness\nto us and to all men.\nWe bless thee for our creation, preservation,\nand all the blessings of this life;\nbut above all for thine inestimable love\nin the redemption of the world by our Lord Jesus Christ,\nfor the means of grace, and for the hope of glory.\nAnd, we beseech thee,\ngive us that due sense of all thy mercies,\nthat our hearts may be unfeignedly thankful;\nand that we show forth thy praise,\nnot only with our lips, but in our lives,\nby giving up our selves to thy service,\nand by walking before thee\nin holiness and righteousness all our days;\nthrough Jesus Christ our Lord,\nto whom, with thee and the Holy Ghost,\nbe all honor and glory, world without end. Amen.",
   "chrysostom": "Almighty God, who hast given us grace at this time with one accord to make our common supplication unto thee, and hast promised through thy well-beloved Son that when two or three are gathered together in his Name thou wilt be in the midst of them: Fulfill now, O Lord, the desires and petitions of thy servants as may be best for us; granting us in this world knowledge of thy truth, and in the world to come life everlasting. Amen.",
   "grace": [
    [
     "The grace of our Lord Jesus Christ, and the love of God, and the fellowship of the Holy Ghost, be with us all evermore. Amen.",
     "2 Corinthians 13:14"
    ],
    [
     "May the God of hope fill us with all joy and peace in believing through the power of the Holy Spirit. Amen.",
     "Romans 15:13"
    ],
    [
     "Glory to God whose power, working in us, can do infinitely more than we can ask or imagine: Glory to him from generation to generation in the Church, and in Christ Jesus for ever and ever. Amen.",
     "Ephesians 3:20, 21"
    ]
   ]
  },
  "ep": {
   "sentences": {
    "any": [
     [
      "Let my prayer be set forth in thy sight as the incense, and let the lifting up of my hands be an evening sacrifice.",
      "Psalm 141:2"
     ],
     [
      "Grace be unto you, and peace, from God our Father, and from the Lord Jesus Christ.",
      "Philippians 1:2"
     ],
     [
      "O worship the Lord in the beauty of holiness; let the whole earth stand in awe of him.",
      "Psalm 96:9"
     ],
     [
      "Thine is the day, O God, thine also the night; thou hast established the moon and the sun. Thou hast fixed all the boundaries of the earth; thou hast made summer and winter.",
      "Psalm 74:15, 16"
     ],
     [
      "I will bless the Lord who giveth me counsel; my heart teacheth me, night after night. I have set the Lord always before me; because he is at my right hand, I shall not fall.",
      "Psalm 16:7, 8"
     ],
     [
      "Seek him that made the Pleiades and Orion, that turneth deep darkness into the morning, and darkeneth the day into night; that calleth for the waters of the sea, and poureth them out upon the face of the earth: The Lord is his Name.",
      "Amos 5:8"
     ],
     [
      "If I say, “Surely the darkness will cover me, and the light around me turn to night,” darkness is not dark to thee, O Lord; the night is as bright as the day; darkness and light to thee are both alike.",
      "Psalm 139:10, 11"
     ],
     [
      "Jesus said, “I am the light of the world; he that followeth me shall not walk in darkness, but shall have the light of life.”",
      "John 8:12"
     ]
    ]
   },
   "bid": [
    "Dear friends in Christ, here in the presence of Almighty God, let us kneel in silence, and with penitent and obedient hearts confess our sins, so that we may obtain forgiveness by his infinite goodness and mercy.",
    "Let us humbly confess our sins unto Almighty God."
   ],
   "confess": "Almighty and most merciful Father,\nwe have erred and strayed from thy ways like lost sheep,\nwe have followed too much the devices and desires of our own hearts,\nwe have offended against thy holy laws,\nwe have left undone those things which we ought to have done,\nand we have done those things which we ought not to have done.\nBut thou, O Lord, have mercy upon us,\nspare thou those who confess their faults,\nrestore thou those who are penitent,\naccording to thy promises declared unto mankind\nin Christ Jesus our Lord;\nand grant, O most merciful Father, for his sake,\nthat we may hereafter live a godly, righteous, and sober life,\nto the glory of thy holy Name. Amen.",
   "open": [
    "O God, make speed to save us.",
    "O Lord, make haste to help us."
   ],
   "glory": "Glory to the Father, and to the Son, and to the Holy Spirit: as it was in the beginning, is now, and will be for ever. Amen.",
   "phos": "O gracious Light,\npure brightness of the everliving Father in heaven,\nO Jesus Christ, holy and blessed!\nNow as we come to the setting of the sun,\nand our eyes behold the vesper light,\nwe sing thy praises, O God: Father, Son, and Holy Spirit.\nThou art worthy at all times to be praised by happy voices,\nO Son of God, O Giver of life,\nand to be glorified through all the worlds.",
   "creed": "I believe in God, the Father almighty,\nmaker of heaven and earth;\nAnd in Jesus Christ his only Son our Lord;\nwho was conceived by the Holy Ghost,\nborn of the Virgin Mary,\nsuffered under Pontius Pilate,\nwas crucified, dead, and buried.\nHe descended into hell.\nThe third day he rose again from the dead.\nHe ascended into heaven,\nand sitteth on the right hand of God the Father almighty.\nFrom thence he shall come to judge the quick and the dead.\nI believe in the Holy Ghost,\nthe holy catholic Church,\nthe communion of saints,\nthe forgiveness of sins,\nthe resurrection of the body,\nand the life everlasting. Amen.",
   "suffrages": {
    "A": [
     [
      "V",
      "O Lord, show thy mercy upon us;"
     ],
     [
      "R",
      "And grant us thy salvation."
     ],
     [
      "V",
      "Endue thy ministers with righteousness;"
     ],
     [
      "R",
      "And make thy chosen people joyful."
     ],
     [
      "V",
      "Give peace, O Lord, in all the world;"
     ],
     [
      "R",
      "For only in thee can we live in safety."
     ],
     [
      "V",
      "Lord, keep this nation under thy care;"
     ],
     [
      "R",
      "And guide us in the way of justice and truth."
     ],
     [
      "V",
      "Let thy way be known upon earth;"
     ],
     [
      "R",
      "Thy saving health among all nations."
     ],
     [
      "V",
      "Let not the needy, O Lord, be forgotten;"
     ],
     [
      "R",
      "Nor the hope of the poor be taken away."
     ],
     [
      "V",
      "Create in us clean hearts, O God;"
     ],
     [
      "R",
      "And sustain us with thy Holy Spirit."
     ]
    ],
    "B": [
     [
      "V",
      "That this evening may be holy, good, and peaceful,"
     ],
     [
      "R",
      "We entreat thee, O Lord."
     ],
     [
      "V",
      "That thy holy angels may lead us in paths of peace and goodwill,"
     ],
     [
      "R",
      "We entreat thee, O Lord."
     ],
     [
      "V",
      "That we may be pardoned and forgiven for our sins and offenses,"
     ],
     [
      "R",
      "We entreat thee, O Lord."
     ],
     [
      "V",
      "That there may be peace to thy Church and to the whole world,"
     ],
     [
      "R",
      "We entreat thee, O Lord."
     ],
     [
      "V",
      "That we may depart this life in thy faith and fear, and not be condemned before the great judgment seat of Christ,"
     ],
     [
      "R",
      "We entreat thee, O Lord."
     ],
     [
      "V",
      "That we may be bound together by thy Holy Spirit in the communion of [___________ and] all thy saints, entrusting one another and all our life to Christ,"
     ],
     [
      "R",
      "We entreat thee, O Lord."
     ]
    ]
   },
   "collects": {
    "Sundays": "Lord God, whose Son our Savior Jesus Christ triumphed over the powers of death and prepared for us our place in the new Jerusalem: Grant that we, who have this day given thanks for his resurrection, may praise thee in that City of which he is the light; and where he liveth and reigneth for ever and ever. Amen.",
    "Fridays": "O Lord Jesus Christ, who by thy death didst take away the sting of death: Grant unto us thy servants so to follow in faith where thou hast led the way, that we may at length fall asleep peacefully in thee, and awake up after thy likeness; for thy tender mercies’ sake. Amen.",
    "Saturdays": "O God, the source of eternal light: Shed forth thine unending day upon us who watch for thee, that our lips may praise thee, our lives may bless thee, and our worship on the morrow may give thee glory; through Jesus Christ our Lord. Amen.",
    "Peace": "O God, from whom all holy desires, all good counsels, and all just works do proceed: Give unto thy servants that peace which the world cannot give, that our hearts may be set to obey thy commandments, and also that by thee, we, being defended from the fear of all enemies, may pass our time in rest and quietness; through the merits of Jesus Christ our Savior. Amen.",
    "Aid against Perils": "Lighten our darkness, we beseech thee, O Lord; and by thy great mercy defend us from all perils and dangers of this night; for the love of thy only Son, our Savior Jesus Christ. Amen.",
    "Protection": "O God, who art the life of all who live, the light of the faithful, the strength of those who labor, and the repose of the dead: We thank thee for the timely blessings of the day, and humbly beseech thy merciful protection all the night. Bring us, we pray thee, in safety to the morning hours; through him who died for us and rose again, thy Son our Savior Jesus Christ. Amen.",
    "the Presence of Christ": "Lord Jesus, stay with us, for evening is at hand and the day is past; be our companion in the way, kindle our hearts, and awaken hope, that we may know thee as thou art revealed in Scripture and the breaking of bread. Grant this for the sake of thy love. Amen."
   },
   "mission": [
    "O God and Father of all, whom the whole heavens adore: Let the whole earth also worship thee, all nations obey thee, all tongues confess and bless thee, and men and women everywhere love thee and serve thee in peace; through Jesus Christ our Lord. Amen.",
    "Keep watch, dear Lord, with those who work, or watch, or weep this night, and give thine angels charge over those who sleep. Tend the sick, Lord Christ; give rest to the weary, bless the dying, soothe the suffering, pity the afflicted, shield the joyous; and all for thy love’s sake. Amen.",
    "O God, who dost manifest in thy servants the signs of thy presence: Send forth upon us the Spirit of love, that in companionship with one another thine abounding grace may increase among us; through Jesus Christ our Lord. Amen."
   ],
   "thanks": "Almighty God, Father of all mercies,\nwe thine unworthy servants\ndo give thee most humble and hearty thanks\nfor all thy goodness and loving-kindness\nto us and to all men.\nWe bless thee for our creation, preservation,\nand all the blessings of this life;\nbut above all for thine inestimable love\nin the redemption of the world by our Lord Jesus Christ,\nfor the means of grace, and for the hope of glory.\nAnd, we beseech thee,\ngive us that due sense of all thy mercies,\nthat our hearts may be unfeignedly thankful;\nand that we show forth thy praise,\nnot only with our lips, but in our lives,\nby giving up our selves to thy service,\nand by walking before thee\nin holiness and righteousness all our days;\nthrough Jesus Christ our Lord,\nto whom, with thee and the Holy Ghost,\nbe all honor and glory, world without end. Amen.",
   "chrysostom": "Almighty God, who hast given us grace at this time with one accord to make our common supplication unto thee, and hast promised through thy well-beloved Son that when two or three are gathered together in his Name thou wilt be in the midst of them: Fulfill now, O Lord, the desires and petitions of thy servants as may be best for us; granting us in this world knowledge of thy truth, and in the world to come life everlasting. Amen.",
   "grace": [
    [
     "The grace of our Lord Jesus Christ, and the love of God, and the fellowship of the Holy Ghost, be with us all evermore. Amen.",
     "2 Corinthians 13:14"
    ],
    [
     "May the God of hope fill us with all joy and peace in believing through the power of the Holy Spirit. Amen.",
     "Romans 15:13"
    ],
    [
     "Glory to God whose power, working in us, can do infinitely more than we can ask or imagine: Glory to him from generation to generation in the Church, and in Christ Jesus for ever and ever. Amen.",
     "Ephesians 3:20, 21"
    ]
   ]
  }
 },
 "2": {
  "mp": {
   "sentences": {
    "advent": [
     [
      "Watch, for you do not know when the master of the house will come, in the evening, or at midnight, or at cockcrow, or in the morning, lest he come suddenly and find you asleep.",
      "Mark 13:35, 36"
     ],
     [
      "In the wilderness prepare the way of the Lord, make straight in the desert a highway for our God.",
      "Isaiah 40:3"
     ],
     [
      "The glory of the Lord shall be revealed, and all flesh shall see it together.",
      "Isaiah 40:5"
     ]
    ],
    "christmas": [
     [
      "Behold, I bring you good news of a great joy which will come to all the people; for to you is born this day in the city of David, a Savior, who is Christ the Lord.",
      "Luke 2:10, 11"
     ],
     [
      "Behold, the dwelling of God is with mankind. He will dwell with them, and they shall be his people, and God himself will be with them, and be their God.",
      "Revelation 21:3"
     ]
    ],
    "epiphany": [
     [
      "Nations shall come to your light, and kings to the brightness of your rising.",
      "Isaiah 60:3"
     ],
     [
      "I will give you as a light to the nations, that my salvation may reach to the end of the earth.",
      "Isaiah 49:6b"
     ],
     [
      "From the rising of the sun to its setting my Name shall be great among the nations, and in every place incense shall be offered to my Name, and a pure offering; for my Name shall be great among the nations, says the Lord of hosts.",
      "Malachi 1:11"
     ]
    ],
    "lent": [
     [
      "If we say we have no sin, we deceive ourselves, and the truth is not in us, but if we confess our sins, God, who is faithful and just, will forgive our sins and cleanse us from all unrighteousness.",
      "1 John 1:8, 9"
     ],
     [
      "Rend your hearts and not your garments. Return to the Lord your God, for he is gracious and merciful, slow to anger and abounding in steadfast love, and repents of evil.",
      "Joel 2:13"
     ],
     [
      "I will arise and go to my father, and I will say to him, “Father, I have sinned against heaven and before you; I am no longer worthy to be called your son.”",
      "Luke 15:18, 19"
     ],
     [
      "To the Lord our God belong mercy and forgiveness, because we have rebelled against him and have not obeyed the voice of the Lord our God by following his laws which he set before us.",
      "Daniel 9:9, 10"
     ],
     [
      "Jesus said, “If anyone would come after me, let him deny himself and take up his cross and follow me.”",
      "Mark 8:34"
     ]
    ],
    "holyweek": [
     [
      "All we like sheep have gone astray; we have turned every one to his own way; and the Lord has laid on him the iniquity of us all.",
      "Isaiah 53:6"
     ],
     [
      "Is it nothing to you, all you who pass by? Look and see if there is any sorrow like my sorrow which was brought upon me, whom the Lord has afflicted.",
      "Lamentations 1:12"
     ]
    ],
    "easter": [
     [
      "On this day the Lord has acted; we will rejoice and be glad in it.",
      "Psalm 118:24"
     ],
     [
      "Thanks be to God, who gives us the victory through our Lord Jesus Christ.",
      "1 Corinthians 15:57"
     ],
     [
      "If then you have been raised with Christ, seek the things that are above, where Christ is, seated at the right hand of God.",
      "Colossians 3:1"
     ],
     [
      "Christ has entered, not into a sanctuary made with hands, a copy of the true one, but into heaven itself, now to appear in the presence of God on our behalf.",
      "Hebrews 9:24"
     ],
     [
      "You shall receive power when the Holy Spirit has come upon you; and you shall be my witnesses in Jerusalem, and in all Judea, and Samaria, and to the ends of the earth.",
      "Acts 1:8"
     ]
    ],
    "trinity": [
     [
      "Holy, holy, holy is the Lord God Almighty, who was, and is, and is to come!",
      "Revelation 4:8"
     ]
    ],
    "saints": [
     [
      "We give thanks to the Father, who has made us worthy to share in the inheritance of the saints in light.",
      "Colossians 1:12"
     ],
     [
      "You are no longer strangers and sojourners, but fellow citizens with the saints and members of the household of God.",
      "Ephesians 2:19"
     ],
     [
      "Their sound has gone out into all lands, and their message to the ends of the world.",
      "Psalm 19:4"
     ]
    ],
    "thanks": [
     [
      "Give thanks to the Lord, and call upon his Name; make known his deeds among the peoples.",
      "Psalm 105:1"
     ]
    ],
    "any": [
     [
      "Grace to you and peace from God our Father and the Lord Jesus Christ.",
      "Philippians 1:2"
     ],
     [
      "I was glad when they said to me, “Let us go to the house of the Lord.”",
      "Psalm 122:1"
     ],
     [
      "Let the words of my mouth and the meditation of my heart be acceptable in your sight, O Lord, my strength and my redeemer.",
      "Psalm 19:14"
     ],
     [
      "Send out your light and your truth, that they may lead me, and bring me to your holy hill and to your dwelling.",
      "Psalm 43:3"
     ],
     [
      "The Lord is in his holy temple; let all the earth keep silence before him.",
      "Habakkuk 2:20"
     ],
     [
      "The hour is coming, and now is, when the true worshipers will worship the Father in spirit and truth, for such the Father seeks to worship him.",
      "John 4:23"
     ],
     [
      "Thus says the high and lofty One who inhabits eternity, whose name is Holy, “I dwell in the high and holy place and also with the one who has a contrite and humble spirit, to revive the spirit of the humble and to revive the heart of the contrite.”",
      "Isaiah 57:15"
     ]
    ]
   },
   "easterCall": [
    "Alleluia! Christ is risen.",
    "The Lord is risen indeed. Alleluia!"
   ],
   "bid": [
    "Dearly beloved, we have come together in the presence of Almighty God our heavenly Father, to set forth his praise, to hear his holy Word, and to ask, for ourselves and on behalf of others, those things that are necessary for our life and our salvation. And so that we may prepare ourselves in heart and mind to worship him, let us kneel in silence, and with penitent and obedient hearts confess our sins, that we may obtain forgiveness by his infinite goodness and mercy.",
    "Let us confess our sins against God and our neighbor."
   ],
   "confess": "Most merciful God,\nwe confess that we have sinned against you\nin thought, word, and deed,\nby what we have done,\nand by what we have left undone.\nWe have not loved you with our whole heart;\nwe have not loved our neighbors as ourselves.\nWe are truly sorry and we humbly repent.\nFor the sake of your Son Jesus Christ,\nhave mercy on us and forgive us;\nthat we may delight in your will,\nand walk in your ways,\nto the glory of your Name. Amen.",
   "open": [
    "Lord, open our lips.",
    "And our mouth shall proclaim your praise."
   ],
   "glory": "Glory to the Father, and to the Son, and to the Holy Spirit: as it was in the beginning, is now, and will be for ever. Amen.",
   "antiphons": {
    "advent": [
     "Our King and Savior now draws near: Come let us adore him."
    ],
    "christmas": [
     "Alleluia. To us a child is born: Come let us adore him. Alleluia."
    ],
    "epiphany": [
     "The Lord has shown forth his glory: Come let us adore him."
    ],
    "lent": [
     "The Lord is full of compassion and mercy: Come let us adore him."
    ],
    "easter": [
     "Alleluia. The Lord is risen indeed: Come let us adore him. Alleluia."
    ],
    "ascension": [
     "Alleluia. Christ the Lord has ascended into heaven: Come let us adore him. Alleluia."
    ],
    "pentecost": [
     "Alleluia. The Spirit of the Lord renews the face of the earth: Come let us adore him. Alleluia."
    ],
    "trinity": [
     "Father, Son, and Holy Spirit, one God: Come let us adore him."
    ],
    "any": [
     "The earth is the Lord’s, for he made it: Come let us adore him.",
     "Worship the Lord in the beauty of holiness: Come let us adore him.",
     "The mercy of the Lord is everlasting: Come let us adore him."
    ],
    "feast": [
     "[Alleluia.] The Word was made flesh and dwelt among us: Come let us adore him. [Alleluia.]"
    ],
    "saints": [
     "[Alleluia.] The Lord is glorious in his saints: Come let us adore him. [Alleluia.]"
    ]
   },
   "venite": [
    "Come, let us sing to the Lord; *\nlet us shout for joy to the Rock of our salvation.",
    "Let us come before his presence with thanksgiving *\nand raise a loud shout to him with psalms.",
    "For the Lord is a great God, *\nand a great King above all gods.",
    "In his hand are the caverns of the earth, *\nand the heights of the hills are his also.",
    "The sea is his, for he made it, *\nand his hands have molded the dry land.",
    "Come, let us bow down, and bend the knee, *\nand kneel before the Lord our Maker.",
    "For he is our God,\nand we are the people of his pasture and the sheep of his hand. *\nOh, that today you would hearken to his voice!"
   ],
   "jubilate": [
    "Be joyful in the Lord, all you lands; *\nserve the Lord with gladness\nand come before his presence with a song.",
    "Know this: The Lord himself is God; *\nhe himself has made us, and we are his;\nwe are his people and the sheep of his pasture.",
    "Enter his gates with thanksgiving;\ngo into his courts with praise; *\ngive thanks to him and call upon his Name.",
    "For the Lord is good;\nhis mercy is everlasting; *\nand his faithfulness endures from age to age."
   ],
   "pascha": [
    "Alleluia.\nChrist our Passover has been sacrificed for us; *\ntherefore let us keep the feast,",
    "Not with the old leaven, the leaven of malice and evil, *\nbut with the unleavened bread of sincerity and truth. Alleluia.",
    "Christ being raised from the dead will never die again; *\ndeath no longer has dominion over him.",
    "The death that he died, he died to sin, once for all; *\nbut the life he lives, he lives to God.",
    "So also consider yourselves dead to sin, *\nand alive to God in Jesus Christ our Lord. Alleluia.",
    "Christ has been raised from the dead, *\nthe first fruits of those who have fallen asleep.",
    "For since by a man came death, *\nby a man has come also the resurrection of the dead.",
    "For as in Adam all die, *\nso also in Christ shall all be made alive. Alleluia."
   ],
   "creed": "I believe in God, the Father almighty,\ncreator of heaven and earth.\nI believe in Jesus Christ, his only Son, our Lord.\nHe was conceived by the power of the Holy Spirit\nand born of the Virgin Mary.\nHe suffered under Pontius Pilate,\nwas crucified, died, and was buried.\nHe descended to the dead.\nOn the third day he rose again.\nHe ascended into heaven,\nand is seated at the right hand of the Father.\nHe will come again to judge the living and the dead.\nI believe in the Holy Spirit,\nthe holy catholic Church,\nthe communion of saints,\nthe forgiveness of sins,\nthe resurrection of the body,\nand the life everlasting. Amen.",
   "suffrages": {
    "A": [
     [
      "V",
      "Show us your mercy, O Lord;"
     ],
     [
      "R",
      "And grant us your salvation."
     ],
     [
      "V",
      "Clothe your ministers with righteousness;"
     ],
     [
      "R",
      "Let your people sing with joy."
     ],
     [
      "V",
      "Give peace, O Lord, in all the world;"
     ],
     [
      "R",
      "For only in you can we live in safety."
     ],
     [
      "V",
      "Lord, keep this nation under your care;"
     ],
     [
      "R",
      "And guide us in the way of justice and truth."
     ],
     [
      "V",
      "Let your way be known upon earth;"
     ],
     [
      "R",
      "Your saving health among all nations."
     ],
     [
      "V",
      "Let not the needy, O Lord, be forgotten;"
     ],
     [
      "R",
      "Nor the hope of the poor be taken away."
     ],
     [
      "V",
      "Create in us clean hearts, O God;"
     ],
     [
      "R",
      "And sustain us with your Holy Spirit."
     ]
    ],
    "B": [
     [
      "V",
      "Save your people, Lord, and bless your inheritance;"
     ],
     [
      "R",
      "Govern and uphold them, now and always."
     ],
     [
      "V",
      "Day by day we bless you;"
     ],
     [
      "R",
      "We praise your Name for ever."
     ],
     [
      "V",
      "Lord, keep us from all sin today;"
     ],
     [
      "R",
      "Have mercy on us, Lord, have mercy."
     ],
     [
      "V",
      "Lord, show us your love and mercy;"
     ],
     [
      "R",
      "For we put our trust in you."
     ],
     [
      "V",
      "In you, Lord, is our hope;"
     ],
     [
      "R",
      "And we shall never hope in vain."
     ]
    ]
   },
   "collects": {
    "Sundays": "O God, you make us glad with the weekly remembrance of the glorious resurrection of your Son our Lord: Give us this day such blessing through our worship of you, that the week to come may be spent in your favor; through Jesus Christ our Lord. Amen.",
    "Fridays": "Almighty God, whose most dear Son went not up to joy but first he suffered pain, and entered not into glory before he was crucified: Mercifully grant that we, walking in the way of the cross, may find it none other than the way of life and peace; through Jesus Christ your Son our Lord. Amen.",
    "Saturdays": "Almighty God, who after the creation of the world rested from all your works and sanctified a day of rest for all your creatures: Grant that we, putting away all earthly anxieties, may be duly prepared for the service of your sanctuary, and that our rest here upon earth may be a preparation for the eternal rest promised to your people in heaven; through Jesus Christ our Lord. Amen.",
    "the Renewal of Life": "O God, the King eternal, whose light divides the day from the night and turns the shadow of death into the morning: Drive far from us all wrong desires, incline our hearts to keep your law, and guide our feet into the way of peace; that, having done your will with cheerfulness during the day, we may, when night comes, rejoice to give you thanks; through Jesus Christ our Lord. Amen.",
    "Peace": "O God, the author of peace and lover of concord, to know you is eternal life and to serve you is perfect freedom: Defend us, your humble servants, in all assaults of our enemies; that we, surely trusting in your defense, may not fear the power of any adversaries; through the might of Jesus Christ our Lord. Amen.",
    "Grace": "Lord God, almighty and everlasting Father, you have brought us in safety to this new day: Preserve us with your mighty power, that we may not fall into sin, nor be overcome by adversity; and in all we do, direct us to the fulfilling of your purpose; through Jesus Christ our Lord. Amen.",
    "Guidance": "Heavenly Father, in you we live and move and have our being: We humbly pray you so to guide and govern us by your Holy Spirit, that in all the cares and occupations of our life we may not forget you, but may remember that we are ever walking in your sight; through Jesus Christ our Lord. Amen."
   },
   "mission": [
    "Almighty and everlasting God, by whose Spirit the whole body of your faithful people is governed and sanctified: Receive our supplications and prayers which we offer before you for all members of your holy Church, that in their vocation and ministry they may truly and devoutly serve you; through our Lord and Savior Jesus Christ. Amen.",
    "O God, you have made of one blood all the peoples of the earth, and sent your blessed Son to preach peace to those who are far off and to those who are near: Grant that people everywhere may seek after you and find you; bring the nations into your fold; pour out your Spirit upon all flesh; and hasten the coming of your kingdom; through Jesus Christ our Lord. Amen.",
    "Lord Jesus Christ, you stretched out your arms of love on the hard wood of the cross that everyone might come within the reach of your saving embrace: So clothe us in your Spirit that we, reaching forth our hands in love, may bring those who do not know you to the knowledge and love of you; for the honor of your Name. Amen."
   ],
   "thanks": "Almighty God, Father of all mercies,\nwe your unworthy servants give you humble thanks\nfor all your goodness and loving-kindness\nto us and to all whom you have made.\nWe bless you for our creation, preservation,\nand all the blessings of this life;\nbut above all for your immeasurable love\nin the redemption of the world by our Lord Jesus Christ;\nfor the means of grace, and for the hope of glory.\nAnd, we pray, give us such an awareness of your mercies,\nthat with truly thankful hearts we may show forth your praise,\nnot only with our lips, but in our lives,\nby giving up our selves to your service,\nand by walking before you\nin holiness and righteousness all our days;\nthrough Jesus Christ our Lord,\nto whom, with you and the Holy Spirit,\nbe honor and glory throughout all ages. Amen.",
   "chrysostom": "Almighty God, you have given us grace at this time with one accord to make our common supplication to you; and you have promised through your well-beloved Son that when two or three are gathered together in his Name you will be in the midst of them: Fulfill now, O Lord, our desires and petitions as may be best for us; granting us in this world knowledge of your truth, and in the age to come life everlasting. Amen.",
   "grace": [
    [
     "The grace of our Lord Jesus Christ, and the love of God, and the fellowship of the Holy Spirit, be with us all evermore. Amen.",
     "2 Corinthians 13:14"
    ],
    [
     "May the God of hope fill us with all joy and peace in believing through the power of the Holy Spirit. Amen.",
     "Romans 15:13"
    ],
    [
     "Glory to God whose power, working in us, can do infinitely more than we can ask or imagine: Glory to him from generation to generation in the Church, and in Christ Jesus for ever and ever. Amen.",
     "Ephesians 3:20, 21"
    ]
   ]
  },
  "ep": {
   "sentences": {
    "any": [
     [
      "Let my prayer be set forth in your sight as incense, the lifting up of my hands as the evening sacrifice.",
      "Psalm 141:2"
     ],
     [
      "Grace to you and peace from God our Father and from the Lord Jesus Christ.",
      "Philippians 1:2"
     ],
     [
      "Worship the Lord in the beauty of holiness; let the whole earth tremble before him.",
      "Psalm 96:9"
     ],
     [
      "Yours is the day, O God, yours also the night; you established the moon and the sun. You fixed all the boundaries of the earth; you made both summer and winter.",
      "Psalm 74:15, 16"
     ],
     [
      "I will bless the Lord who gives me counsel; my heart teaches me, night after night. I have set the Lord always before me; because he is at my right hand, I shall not fall.",
      "Psalm 16:7, 8"
     ],
     [
      "Seek him who made the Pleiades and Orion, and turns deep darkness into the morning, and darkens the day into night; who calls for the waters of the sea and pours them out upon the surface of the earth: The Lord is his name.",
      "Amos 5:8"
     ],
     [
      "If I say, “Surely the darkness will cover me, and the light around me turn to night,” darkness is not dark to you, O Lord; the night is as bright as the day; darkness and light to you are both alike.",
      "Psalm 139:10, 11"
     ],
     [
      "Jesus said, “I am the light of the world; whoever follows me will not walk in darkness, but will have the light of life.”",
      "John 8:12"
     ]
    ]
   },
   "bid": [
    "Dear friends in Christ, here in the presence of Almighty God, let us kneel in silence, and with penitent and obedient hearts confess our sins, so that we may obtain forgiveness by his infinite goodness and mercy.",
    "Let us confess our sins against God and our neighbor."
   ],
   "confess": "Most merciful God,\nwe confess that we have sinned against you\nin thought, word, and deed,\nby what we have done,\nand by what we have left undone.\nWe have not loved you with our whole heart;\nwe have not loved our neighbors as ourselves.\nWe are truly sorry and we humbly repent.\nFor the sake of your Son Jesus Christ,\nhave mercy on us and forgive us;\nthat we may delight in your will,\nand walk in your ways,\nto the glory of your Name. Amen.",
   "open": [
    "O God, make speed to save us.",
    "O Lord, make haste to help us."
   ],
   "glory": "Glory to the Father, and to the Son, and to the Holy Spirit: as it was in the beginning, is now, and will be for ever. Amen.",
   "phos": "O gracious Light,\npure brightness of the everliving Father in heaven,\nO Jesus Christ, holy and blessed!\nNow as we come to the setting of the sun,\nand our eyes behold the vesper light,\nwe sing your praises, O God: Father, Son, and Holy Spirit.\nYou are worthy at all times to be praised by happy voices,\nO Son of God, O Giver of life,\nand to be glorified through all the worlds.",
   "creed": "I believe in God, the Father almighty,\ncreator of heaven and earth.\nI believe in Jesus Christ, his only Son, our Lord.\nHe was conceived by the power of the Holy Spirit\nand born of the Virgin Mary.\nHe suffered under Pontius Pilate,\nwas crucified, died, and was buried.\nHe descended to the dead.\nOn the third day he rose again.\nHe ascended into heaven,\nand is seated at the right hand of the Father.\nHe will come again to judge the living and the dead.\nI believe in the Holy Spirit,\nthe holy catholic Church,\nthe communion of saints,\nthe forgiveness of sins,\nthe resurrection of the body,\nand the life everlasting. Amen.",
   "suffrages": {
    "A": [
     [
      "V",
      "Show us your mercy, O Lord;"
     ],
     [
      "R",
      "And grant us your salvation."
     ],
     [
      "V",
      "Clothe your ministers with righteousness;"
     ],
     [
      "R",
      "Let your people sing with joy."
     ],
     [
      "V",
      "Give peace, O Lord, in all the world;"
     ],
     [
      "R",
      "For only in you can we live in safety."
     ],
     [
      "V",
      "Lord, keep this nation under your care;"
     ],
     [
      "R",
      "And guide us in the way of justice and truth."
     ],
     [
      "V",
      "Let your way be known upon earth;"
     ],
     [
      "R",
      "Your saving health among all nations."
     ],
     [
      "V",
      "Let not the needy, O Lord, be forgotten;"
     ],
     [
      "R",
      "Nor the hope of the poor be taken away."
     ],
     [
      "V",
      "Create in us clean hearts, O God;"
     ],
     [
      "R",
      "And sustain us with your Holy Spirit."
     ]
    ],
    "B": [
     [
      "V",
      "That this evening may be holy, good, and peaceful,"
     ],
     [
      "R",
      "We entreat you, O Lord."
     ],
     [
      "V",
      "That your holy angels may lead us in paths of peace and goodwill,"
     ],
     [
      "R",
      "We entreat you, O Lord."
     ],
     [
      "V",
      "That we may be pardoned and forgiven for our sins and offenses,"
     ],
     [
      "R",
      "We entreat you, O Lord."
     ],
     [
      "V",
      "That there may be peace to your Church and to the whole world,"
     ],
     [
      "R",
      "We entreat you, O Lord."
     ],
     [
      "V",
      "That we may depart this life in your faith and fear, and not be condemned before the great judgment seat of Christ,"
     ],
     [
      "R",
      "We entreat you, O Lord."
     ],
     [
      "V",
      "That we may be bound together by your Holy Spirit in the communion of [_______ and] all your saints, entrusting one another and all our life to Christ,"
     ],
     [
      "R",
      "We entreat you, O Lord."
     ]
    ]
   },
   "collects": {
    "Sundays": "Lord God, whose Son our Savior Jesus Christ triumphed over the powers of death and prepared for us our place in the new Jerusalem: Grant that we, who have this day given thanks for his resurrection, may praise you in that City of which he is the light, and where he lives and reigns for ever and ever. Amen.",
    "Fridays": "Lord Jesus Christ, by your death you took away the sting of death: Grant to us your servants so to follow in faith where you have led the way, that we may at length fall asleep peacefully in you and wake up in your likeness; for your tender mercies’ sake. Amen.",
    "Saturdays": "O God, the source of eternal light: Shed forth your unending day upon us who watch for you, that our lips may praise you, our lives may bless you, and our worship on the morrow give you glory; through Jesus Christ our Lord. Amen.",
    "Peace": "Most holy God, the source of all good desires, all right judgments, and all just works: Give to us, your servants, that peace which the world cannot give, so that our minds may be fixed on the doing of your will, and that we, being delivered from the fear of all enemies, may live in peace and quietness; through the mercies of Christ Jesus our Savior. Amen.",
    "Aid against Perils": "Be our light in the darkness, O Lord, and in your great mercy defend us from all perils and dangers of this night; for the love of your only Son, our Savior Jesus Christ. Amen.",
    "Protection": "O God, the life of all who live, the light of the faithful, the strength of those who labor, and the repose of the dead: We thank you for the blessings of the day that is past, and humbly ask for your protection through the coming night. Bring us in safety to the morning hours; through him who died and rose again for us, your Son our Savior Jesus Christ. Amen.",
    "the Presence of Christ": "Lord Jesus, stay with us, for evening is at hand and the day is past; be our companion in the way, kindle our hearts, and awaken hope, that we may know you as you are revealed in Scripture and the breaking of bread. Grant this for the sake of your love. Amen."
   },
   "mission": [
    "O God and Father of all, whom the whole heavens adore: Let the whole earth also worship you, all nations obey you, all tongues confess and bless you, and men and women everywhere love you and serve you in peace; through Jesus Christ our Lord. Amen.",
    "Keep watch, dear Lord, with those who work, or watch, or weep this night, and give your angels charge over those who sleep. Tend the sick, Lord Christ; give rest to the weary, bless the dying, soothe the suffering, pity the afflicted, shield the joyous; and all for your love’s sake. Amen.",
    "O God, you manifest in your servants the signs of your presence: Send forth upon us the Spirit of love, that in companionship with one another your abounding grace may increase among us; through Jesus Christ our Lord. Amen."
   ],
   "thanks": "Almighty God, Father of all mercies,\nwe your unworthy servants give you humble thanks\nfor all your goodness and loving-kindness\nto us and to all whom you have made.\nWe bless you for our creation, preservation,\nand all the blessings of this life;\nbut above all for your immeasurable love\nin the redemption of the world by our Lord Jesus Christ;\nfor the means of grace, and for the hope of glory.\nAnd, we pray, give us such an awareness of your mercies,\nthat with truly thankful hearts we may show forth your praise,\nnot only with our lips, but in our lives,\nby giving up our selves to your service,\nand by walking before you\nin holiness and righteousness all our days;\nthrough Jesus Christ our Lord,\nto whom, with you and the Holy Spirit,\nbe honor and glory throughout all ages. Amen.",
   "chrysostom": "Almighty God, you have given us grace at this time with one accord to make our common supplication to you; and you have promised through your well-beloved Son that when two or three are gathered together in his Name you will be in the midst of them: Fulfill now, O Lord, our desires and petitions as may be best for us; granting us in this world knowledge of your truth, and in the age to come life everlasting. Amen.",
   "grace": [
    [
     "The grace of our Lord Jesus Christ, and the love of God, and the fellowship of the Holy Spirit, be with us all evermore. Amen.",
     "2 Corinthians 13:14"
    ],
    [
     "May the God of hope fill us with all joy and peace in believing through the power of the Holy Spirit. Amen.",
     "Romans 15:13"
    ],
    [
     "Glory to God whose power, working in us, can do infinitely more than we can ask or imagine: Glory to him from generation to generation in the Church, and in Christ Jesus for ever and ever. Amen.",
     "Ephesians 3:20, 21"
    ]
   ]
  }
 }
};
