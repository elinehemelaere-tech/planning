ObjC.import('Cocoa');
function run(argv) {
  var s = 1024;
  var img = $.NSImage.alloc.initWithSize($.NSMakeSize(s, s));
  img.lockFocus;
  $.NSColor.colorWithSRGBRedGreenBlueAlpha(0.24, 0.49, 0.79, 1).setFill;
  $.NSBezierPath.bezierPathWithRoundedRectXRadiusYRadius($.NSMakeRect(80, 80, 864, 864), 190, 190).fill;
  var attrs = $.NSDictionary.dictionaryWithObjectsForKeys(
    $([$.NSFont.fontWithNameSize('Apple Color Emoji', 520)]), $([$.NSFontAttributeName]));
  var str = $.NSString.alloc.initWithUTF8String('📅');
  var sz = str.sizeWithAttributes(attrs);
  str.drawAtPointWithAttributes($.NSMakePoint((s - sz.width) / 2, (s - sz.height) / 2), attrs);
  img.unlockFocus;
  var rep = $.NSBitmapImageRep.imageRepWithData(img.TIFFRepresentation);
  rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $()).writeToFileAtomically(argv[0], true);
}
